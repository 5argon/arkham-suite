import type { Card } from '@5argon/arkham-kohaku';
import type { ReviewCountsData, ReviewRowData } from '@5argon/arkham-life-ui';

import { reviewCardHref } from '$lib/review/paths';
import { toCore2026Code } from '$lib/starter-content';

import { slimCard } from '../card-users';
import { cardByCode } from './cards';
import { compareEntries, type ReviewEntry, slimEntry } from './entry';
import { knownCards, previews, sources, writtenByCard } from './files';
import { sourceEntry } from './source-entry';
import { writtenEntry } from './written-entry';

export const entriesByCard = new Map<string, ReviewEntry[]>();

function entriesOfCard(code: string): ReviewEntry[] {
	let entries = entriesByCard.get(code);
	if (entries === undefined) {
		entries = [];
		entriesByCard.set(code, entries);
	}
	return entries;
}

for (const [code, reviews] of writtenByCard()) {
	for (const review of reviews) entriesOfCard(code).push(writtenEntry(review));
}

for (const source of sources) {
	for (const on of knownCards(source)) entriesOfCard(on.code).push(sourceEntry(source, on, false));
}

// Official posts recap many cards at once, so they stay on the timeline of preview season, unless
// they go card by card.
for (const source of previews) {
	if (source.official && source.cardByCard !== true) continue;
	for (const on of knownCards(source)) entriesOfCard(on.code).push(sourceEntry(source, on, true));
}

for (const entries of entriesByCard.values()) {
	entries.sort(compareEntries);
}

/**
 * A part of a review of another card that speaks about this card, usually an investigator.
 */
export interface CardInsightRow {
	entry: ReviewRowData;
	/**
	 * The card it's a review of.
	 */
	card: Card;
	/**
	 * Goes right to it.
	 */
	href: string;
}

export const insightsByCard = new Map<string, { sort: ReviewEntry; row: CardInsightRow }[]>();

function addInsight(about: string, sort: ReviewEntry, code: string, href: string, title?: string) {
	const card = cardByCode.get(code);
	if (card === undefined) return;
	const insights = insightsByCard.get(about) ?? [];
	// The row leads with the card, so this is the only thing saying whose it is.
	const entry = { ...slimEntry(sort), title: title ?? sort.person.name };
	insights.push({ sort, row: { entry, card: slimCard(card), href } });
	insightsByCard.set(about, insights);
}

for (const [code, entries] of entriesByCard) {
	for (const entry of entries) {
		for (const { code: about, anchor, title } of entry.subsections ?? []) {
			if (about !== code) addInsight(about, entry, code, reviewCardHref(code, anchor), title);
		}
	}
}

for (const insights of insightsByCard.values()) {
	insights.sort((a, b) => compareEntries(a.sort, b.sort));
}

export function insightsAbout(code: string): CardInsightRow[] {
	return (insightsByCard.get(code) ?? []).map(({ row }) => row);
}

export function countsOf(code: string): ReviewCountsData {
	const entries = entriesByCard.get(code) ?? [];
	const written = entries.filter((entry) => entry.parts !== undefined).length;
	return {
		written,
		external: entries.length - written
	};
}

export function totalCountsOf(cards: Card[]): ReviewCountsData {
	const counts: ReviewCountsData = { written: 0, external: 0 };
	for (const card of cards) {
		const own = countsOf(toCore2026Code(card.code));
		counts.written += own.written;
		counts.external += own.external;
	}
	return counts;
}
