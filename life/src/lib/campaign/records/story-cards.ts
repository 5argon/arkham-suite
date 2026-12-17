/**
 * Each investigator's Earned Story Assets/Weaknesses box of the printed campaign log. A deck recorded
 * with its cards fills its box with the story cards of its last version. The player's edits sit on
 * top, saved per deck in the reserved `storyCards` log section as cards added and cards taken out. A
 * deck without cards has only what the player entered.
 */
import { allStoryCardCodes, campaignStoryCards } from '@5argon/arkham-campaign-data';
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
 *  its first version didn't have. Reward cards are left out. A deck starts with one basic
 *  weakness (or more, as its first version holds), so a basic weakness drawn for that start, where
 *  the first version had the random one or none, isn't counted as added. */
export function deckStoryCodes(deck: DeckCards): string[] {
	const versions = parseDeckVersions(deck);
	const firstEntries = versions[0]?.entries ?? [];
	const first = new Set(firstEntries.map(([code]) => code));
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
		if (
			card.encounterSet === undefined &&
			!listedStoryCards().has(code) &&
			!(weakness && !first.has(code))
		)
			continue;
		if (basic && !first.has(code)) {
			const skip = Math.min(drawnForStart, count);
			drawnForStart -= skip;
			if (skip === count) continue;
		}
		if (!codes.includes(code)) codes.push(code);
	}
	return codes;
}

/** A deck's hand edits to its box. */
export interface StoryCardEdits {
	added: string[];
	removed: string[];
}

/** Each deck's edits, by deck id. */
export function storyCardEdits(logs: readonly CampaignLogEntry[]): Map<string, StoryCardEdits> {
	const out = new Map<string, StoryCardEdits>();
	for (const l of logs) {
		if (l.section !== RESERVED.storyCards) continue;
		const edits: StoryCardEdits = { added: [], removed: [] };
		for (const a of l.args) {
			if (a.type !== 'string') continue;
			if (a.value.startsWith('+')) edits.added.push(a.value.slice(1));
			else if (a.value.startsWith('-')) edits.removed.push(a.value.slice(1));
		}
		out.set(l.key, edits);
	}
	return out;
}

/** A deck's box: its deck's story cards less the ones taken out, then the ones added. */
export function earnedStoryBox(deck: DeckCards, edits?: StoryCardEdits): string[] {
	const removed = new Set(edits?.removed ?? []);
	const box = deckStoryCodes(deck).filter((c) => !removed.has(c));
	for (const c of edits?.added ?? []) if (!box.includes(c)) box.push(c);
	return box;
}

/** The edits that turn a deck's own story cards into `box`. */
export function storyEditsFor(deck: DeckCards, box: readonly string[]): StoryCardEdits {
	const own = deckStoryCodes(deck);
	return {
		added: box.filter((c) => !own.includes(c)),
		removed: own.filter((c) => !box.includes(c))
	};
}

/** The logs with a deck's edits replaced; no edits leaves no entry. */
export function withStoryCardEdits(
	logs: LocalLog[],
	deckId: string,
	edits: StoryCardEdits
): LocalLog[] {
	const rest = logs.filter((l) => !(l.section === RESERVED.storyCards && l.key === deckId));
	if (!edits.added.length && !edits.removed.length) return rest;
	return [
		...rest,
		makeEntry(RESERVED.storyCards, deckId, [
			...edits.added.map((c) => ({ type: 'string' as const, value: `+${c}` })),
			...edits.removed.map((c) => ({ type: 'string' as const, value: `-${c}` }))
		])
	];
}

/** Every card in any of the play's boxes, for the achievements a story card proves. */
export function playStoryCards(
	decks: readonly (DeckCards & { id: string })[],
	logs: readonly CampaignLogEntry[]
): Set<string> {
	const edits = storyCardEdits(logs);
	return new Set(decks.flatMap((d) => earnedStoryBox(d, edits.get(d.id))));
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
