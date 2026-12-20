/**
 * Each investigator's Earned Story Assets/Weaknesses box of the printed campaign log. A deck recorded
 * with its cards fills its box with the story cards of its last version, and crosses off the ones the
 * campaign took out of it on the way. The player's edits sit on top, saved per deck in the reserved
 * `storyCards` log section. A deck without cards has only what the player entered.
 */
import {
	allStoryCardCodes,
	campaignStoryCards,
	leavableStoryCards
} from '@5argon/arkham-campaign-data';
import type { Card } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { REWARDS } from '$lib/campaign/rewards/reward-defs';
import type { CampaignLogEntry } from '$lib/database/document';
import { RESERVED, makeEntry, type LocalLog } from './recorded-state';

/** The card standing for a basic weakness not drawn yet. */
const RANDOM_BASIC_WEAKNESS = '01000';
/** Reward cards a scenario grants (Collector): earned, but not story assets or weaknesses. */
const REWARD_CODES = new Set(REWARDS.map((r) => r.code));
/** The campaign-data catalogue of the side stories. */
const SIDE_STORIES = 'side';

let listed: Set<string> | null = null;
/** Every story card any campaign or side story lists (`storyCards` in campaign-data). */
function listedStoryCards(): Set<string> {
	return (listed ??= allStoryCardCodes());
}

interface DeckCards {
	versions: { sequenceIndex: number; ahdbJson: string }[];
}

/** Story assets and weaknesses the campaign put in the deck: campaign cards in its last version, cards
 *  a campaign lists as story cards (The Circle Undone's Ace of Rods is a player card), and weaknesses
 *  its first version didn't have. Reward cards are left out, and so is an investigator's own
 *  signature weakness, even when the first version missed it. A deck starts with one basic weakness
 *  (or more, as its first version holds), so a basic weakness the first version had, or one drawn for
 *  that start where it had the random one or none, isn't counted as added. */
export function deckStoryCodes(deck: DeckCards): string[] {
	const versions = parseDeckVersions(deck);
	const firstEntries = versions[0]?.entries ?? [];
	const first = new Map(firstEntries);
	const isBasic = (code: string) => cardByCode(code)?.subtypeCode === 'basicweakness';
	const lastEntries = versions.at(-1)?.entries ?? [];
	// The basic weaknesses the deck started with, and how many of them are still the same card.
	const started = Math.max(
		1,
		firstEntries.filter(([code]) => isBasic(code)).reduce((n, [, count]) => n + count, 0)
	);
	const kept = lastEntries
		.filter(([code]) => code !== RANDOM_BASIC_WEAKNESS && isBasic(code) && first.has(code))
		.reduce((n, [, count]) => n + count, 0);
	let drawnForStart = Math.max(0, started - kept);
	const codes: string[] = [];
	for (const [code, count] of lastEntries) {
		const card = cardByCode(code);
		if (!card || REWARD_CODES.has(code) || code === RANDOM_BASIC_WEAKNESS) continue;
		const basic = card.subtypeCode === 'basicweakness';
		const weakness = card.subtypeCode === 'weakness' || basic;
		const signature = !!card.restrictions?.investigatorCardCodes.length;
		if (
			card.encounterSet === undefined &&
			!listedStoryCards().has(code) &&
			!(weakness && !signature && !first.has(code))
		)
			continue;
		if (basic) {
			if (count <= (first.get(code) ?? 0)) continue;
			if (!first.has(code)) {
				const skip = Math.min(drawnForStart, count);
				drawnForStart -= skip;
				if (skip === count) continue;
			}
		}
		if (!codes.includes(code)) codes.push(code);
	}
	return codes;
}

/** A line of a box. A crossed-off one was earned, then left the deck. */
export interface StoryEntry {
	code: string;
	crossed?: true;
}

const leavable = new Map<string, ReadonlySet<string>>();
/** The story cards this campaign can take out of a deck, whose lines can be crossed off. */
export function crossableStoryCards(campaignCode: string): ReadonlySet<string> {
	let codes = leavable.get(campaignCode);
	if (!codes) leavable.set(campaignCode, (codes = leavableStoryCards(campaignCode)));
	return codes;
}

/** The box a deck fills by itself: its story cards, then, crossed off, the ones an earlier version had
 *  that the campaign can take. One still held under the same name only changed its card (a Task turned
 *  over, the Relic of Ages swapped for its next form), so it isn't crossed off. */
export function deckStoryEntries(campaignCode: string, deck: DeckCards): StoryEntry[] {
	const held = deckStoryCodes(deck);
	const crossable = crossableStoryCards(campaignCode);
	const nameOf = (code: string) => cardByCode(code)?.name ?? code;
	const versions = parseDeckVersions(deck);
	const names = new Set([
		...(versions.at(-1)?.entries ?? []).map(([code]) => nameOf(code)),
		...held.map(nameOf)
	]);
	const left: StoryEntry[] = [];
	for (const v of versions.slice(0, -1))
		for (const [code] of v.entries) {
			if (!crossable.has(code) || names.has(nameOf(code))) continue;
			names.add(nameOf(code));
			left.push({ code, crossed: true });
		}
	return [...held.map((code) => ({ code })), ...left];
}

/** A deck's hand edits to its box: cards put in, cards taken out, lines crossed off, and lines the deck
 *  crossed off that aren't. */
export interface StoryCardEdits {
	added: string[];
	removed: string[];
	crossed: string[];
	restored: string[];
}

export const noStoryCardEdits = (): StoryCardEdits => ({
	added: [],
	removed: [],
	crossed: [],
	restored: []
});

/** How each edit is kept in the log entry's args: its mark, then the card code. */
const EDIT_MARKS: Record<string, keyof StoryCardEdits> = {
	'+': 'added',
	'-': 'removed',
	x: 'crossed',
	o: 'restored'
};

/** Each deck's edits, by deck id. */
export function storyCardEdits(logs: readonly CampaignLogEntry[]): Map<string, StoryCardEdits> {
	const out = new Map<string, StoryCardEdits>();
	for (const l of logs) {
		if (l.section !== RESERVED.storyCards) continue;
		const edits = noStoryCardEdits();
		for (const a of l.args) {
			const kind = a.type === 'string' ? EDIT_MARKS[a.value[0]] : undefined;
			if (kind) edits[kind].push(a.value.slice(1));
		}
		out.set(l.key, edits);
	}
	return out;
}

/** A deck's box: what the deck fills in, with the edits on top. The lines crossed off come last. */
export function earnedStoryBox(
	campaignCode: string,
	deck: DeckCards,
	edits: StoryCardEdits = noStoryCardEdits()
): StoryEntry[] {
	const box = deckStoryEntries(campaignCode, deck).filter((e) => !edits.removed.includes(e.code));
	for (const code of edits.added) if (!box.some((e) => e.code === code)) box.push({ code });
	const entries = box.map(({ code, crossed }): StoryEntry => {
		const off = edits.crossed.includes(code) || (!!crossed && !edits.restored.includes(code));
		return off ? { code, crossed: true } : { code };
	});
	return [...entries.filter((e) => !e.crossed), ...entries.filter((e) => e.crossed)];
}

/** The edits that turn what a deck fills in into `box`. */
export function storyEditsFor(
	campaignCode: string,
	deck: DeckCards,
	box: readonly StoryEntry[]
): StoryCardEdits {
	const own = new Map(deckStoryEntries(campaignCode, deck).map((e) => [e.code, e]));
	const codes = (entries: readonly StoryEntry[]) => entries.map((e) => e.code);
	return {
		added: codes(box.filter((e) => !own.has(e.code))),
		removed: [...own.keys()].filter((c) => !box.some((e) => e.code === c)),
		crossed: codes(box.filter((e) => e.crossed && !own.get(e.code)?.crossed)),
		restored: codes(box.filter((e) => !e.crossed && own.get(e.code)?.crossed))
	};
}

/** The logs with a deck's edits replaced; no edits leaves no entry. */
export function withStoryCardEdits(
	logs: LocalLog[],
	deckId: string,
	edits: StoryCardEdits
): LocalLog[] {
	const rest = logs.filter((l) => !(l.section === RESERVED.storyCards && l.key === deckId));
	const args = Object.entries(EDIT_MARKS).flatMap(([mark, kind]) =>
		edits[kind].map((code) => ({ type: 'string' as const, value: mark + code }))
	);
	return args.length ? [...rest, makeEntry(RESERVED.storyCards, deckId, args)] : rest;
}

/** Every card in any of the play's boxes, for the achievements a story card proves. A line crossed off
 *  counts too: the card was earned all the same. */
export function playStoryCards(
	campaignCode: string,
	decks: readonly (DeckCards & { id: string })[],
	logs: readonly CampaignLogEntry[]
): Set<string> {
	const edits = storyCardEdits(logs);
	return new Set(
		decks.flatMap((d) => earnedStoryBox(campaignCode, d, edits.get(d.id)).map((e) => e.code))
	);
}

/** The story cards a campaign's boxes can hold: its own list (with its original's for a Return-to
 *  campaign) and those of the side stories played in it. */
export function campaignStoryCodes(
	campaignCode: string,
	sideStories: readonly string[]
): Set<string> {
	const played = new Set(sideStories);
	return new Set([
		...campaignStoryCards(campaignCode).flatMap((s) => s.codes),
		...campaignStoryCards(SIDE_STORIES)
			.filter((s) => s.scenarios?.some((id) => played.has(id)))
			.flatMap((s) => s.codes)
	]);
}

/** The cards the box offers: these story cards and every basic weakness, or every campaign's story
 *  cards when `codes` is null. */
export function storyCardPool(cards: readonly Card[], codes: ReadonlySet<string> | null): Card[] {
	const offered = codes ?? listedStoryCards();
	return cards.filter(
		(c) =>
			c.code !== RANDOM_BASIC_WEAKNESS && (c.subtypeCode === 'basicweakness' || offered.has(c.code))
	);
}
