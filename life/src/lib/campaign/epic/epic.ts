/**
 * Epic Campaign Mode: campaigns played one after another as one (`EpicRecord`), the investigators who
 * survive one carried into the next. Who carried on is worked out, never stored: a deck of the
 * investigator the campaign before had on the same back, who survived it, is them carried on,
 * whoever plays them, unless it is marked a new one (`epicFresh`). Each investigator's run of campaigns adds up the
 * experience earned; its total is how well they did.
 */
import type { CardCode } from '@5argon/arkham-kohaku';
import {
	canonInvestigator,
	investigatorName,
	isParallelCode
} from '$lib/campaign/decks/card-identity';
import { deckEarnedXp } from '$lib/campaign/decks/deck-career';
import { effectiveTrauma } from '$lib/campaign/decks/deck-trauma-card';
import type { DeckEnd } from '$lib/campaign/decks/deck-trauma';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { DIFFICULTY_ORDER } from '$lib/campaign/utils/difficulty';
import * as m from '$lib/paraglide/messages.js';
import {
	epicCampaigns,
	epicOf,
	type CampaignRecord,
	type DatabaseDocument,
	type DeckRecord,
	type EpicRecord
} from '$lib/database/document';

/** One campaign of an investigator's run: the campaign and their deck in it. */
export interface EpicStep {
	campaign: CampaignRecord;
	deck: DeckRecord;
}

/** The investigator a deck plays, any printing. */
const canon = (d: DeckRecord): string => canonInvestigator(d.investigator.investigatorCode);

/** Who carries on: the investigator, any printing, built with the same back. A parallel back has
 *  other deckbuilding, so a deck kept between campaigns would not be valid on the other back. The
 *  front can change. */
function carrier(d: DeckRecord): string {
	const back = (d.investigator.alternateBackCode || d.investigator.investigatorCode) as CardCode;
	return `${canon(d)}|${isParallelCode(back) ? 'parallel' : 'regular'}`;
}

/** How a campaign took a deck's investigator out, recorded or from trauma reaching their limits. */
export function deckEnd(deck: DeckRecord): DeckEnd | undefined {
	return effectiveTrauma(deck.trauma, deck.investigator)?.end;
}

/** The campaign before this one in its Epic Campaign. */
export function campaignBefore(
	doc: DatabaseDocument,
	campaign: CampaignRecord
): CampaignRecord | null {
	const epic = epicOf(doc, campaign.id);
	if (!epic) return null;
	const list = epicCampaigns(doc, epic);
	const at = list.findIndex((c) => c.id === campaign.id);
	return at > 0 ? list[at - 1] : null;
}

/** The campaign after this one in its Epic Campaign. */
function campaignAfter(doc: DatabaseDocument, campaign: CampaignRecord): CampaignRecord | null {
	const epic = epicOf(doc, campaign.id);
	if (!epic) return null;
	const list = epicCampaigns(doc, epic);
	const at = list.findIndex((c) => c.id === campaign.id);
	return at >= 0 && at < list.length - 1 ? list[at + 1] : null;
}

/** The same investigator on the same back in the campaign before, who survived it: the deck this
 *  one carries on, unless marked a new one. */
export function sameInvestigatorBefore(doc: DatabaseDocument, step: EpicStep): EpicStep | null {
	const before = campaignBefore(doc, step.campaign);
	const deck = before?.decks.find((d) => carrier(d) === carrier(step.deck) && !deckEnd(d));
	return before && deck ? { campaign: before, deck } : null;
}

/** The deck this one carries on; null for an investigator whose run starts here. */
export function continuedFrom(doc: DatabaseDocument, step: EpicStep): EpicStep | null {
	return step.deck.epicFresh ? null : sameInvestigatorBefore(doc, step);
}

/** The deck in the campaign after that carries this one on. */
function continuedBy(doc: DatabaseDocument, step: EpicStep): EpicStep | null {
	const after = campaignAfter(doc, step.campaign);
	if (!after) return null;
	const deck = after.decks.find((d) => {
		const from = continuedFrom(doc, { campaign: after, deck: d });
		return from?.deck.id === step.deck.id && from.campaign.id === step.campaign.id;
	});
	return deck ? { campaign: after, deck } : null;
}

/** The investigator's whole run a deck is in, first campaign first. */
export function epicRun(doc: DatabaseDocument, step: EpicStep): EpicStep[] {
	const before: EpicStep[] = [];
	for (let p = continuedFrom(doc, step); p; p = continuedFrom(doc, p)) before.unshift(p);
	const after: EpicStep[] = [];
	for (let n = continuedBy(doc, step); n; n = continuedBy(doc, n)) after.push(n);
	return [...before, step, ...after];
}

/** Every investigator's run in an Epic Campaign, in the order they began. */
export function epicRuns(doc: DatabaseDocument, epic: EpicRecord): EpicStep[][] {
	const runs: EpicStep[][] = [];
	for (const campaign of epicCampaigns(doc, epic))
		for (const deck of campaign.decks)
			if (!continuedFrom(doc, { campaign, deck })) runs.push(epicRun(doc, { campaign, deck }));
	return runs;
}

/** The experience a deck's investigator earned in its campaign: the number entered, else what its
 *  versions tell. */
export function deckExperience(deck: DeckRecord): number {
	return deck.experienceEarned ?? deckEarnedXp(parseDeckVersions(deck));
}

/** What the campaign log records as "total experience earned" for an investigator carried on: the
 *  experience of every campaign of their run before this one. Null for one whose run starts here. */
export function carriedExperience(doc: DatabaseDocument, step: EpicStep): number | null {
	if (!continuedFrom(doc, step)) return null;
	const run = epicRun(doc, step);
	const at = run.findIndex((s) => s.campaign.id === step.campaign.id);
	return run.slice(0, at).reduce((sum, s) => sum + deckExperience(s.deck), 0);
}

/** What Epic Campaign Mode writes in a campaign's log, a line per investigator carried on: "[name]'s
 *  total experience earned: X." The Logs tab shows them on top, and the log sheet at the top of its
 *  Campaign Notes. */
export function epicLogLines(
	doc: DatabaseDocument,
	campaign: CampaignRecord
): { deckId: string; text: string }[] {
	return campaign.decks.flatMap((deck) => {
		const xp = carriedExperience(doc, { campaign, deck });
		if (xp === null) return [];
		const investigator = investigatorName(deck.investigator.investigatorCode as CardCode);
		return [{ deckId: deck.id, text: m.archive_epic_log_line({ investigator, xp }) }];
	});
}

/** An earlier campaign of the epic that took this deck's investigator out: they can't come back in it. */
export function takenOutBefore(doc: DatabaseDocument, step: EpicStep): CampaignRecord | null {
	const epic = epicOf(doc, step.campaign.id);
	if (!epic) return null;
	for (const c of epicCampaigns(doc, epic)) {
		if (c.id === step.campaign.id) return null;
		if (c.decks.some((d) => canon(d) === canon(step.deck) && deckEnd(d))) return c;
	}
	return null;
}

/** The campaign is played on a lower difficulty than the one before it, which the rules don't allow. */
export function easierThanBefore(doc: DatabaseDocument, campaign: CampaignRecord): boolean {
	const before = campaignBefore(doc, campaign);
	return (
		!!before &&
		DIFFICULTY_ORDER.indexOf(campaign.difficulty) < DIFFICULTY_ORDER.indexOf(before.difficulty)
	);
}

/** The Ultimatums and Boons a campaign counts: its Epic Campaign's, else its own. */
export function recordUltimatumsBoons(
	doc: DatabaseDocument,
	campaign: CampaignRecord
): { ultimatums?: string[]; boons?: string[] } {
	const epic = epicOf(doc, campaign.id);
	return epic ?? campaign;
}
