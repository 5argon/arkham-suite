/**
 * The "Core-Set purist" feat shown on the Night of the Zealot widgets: a clear whose decks use only
 * Core / Revised Core / Core 2026 cards, the investigator included, with a non-parallel investigator.
 * Read from the recorded deck lists (slots and ignore-limit slots, never side slots).
 */
import { cardByCode } from '$lib/card-data';
import { parseDeckVersions } from '../decks/deck-versions';
import { CORE_PRODUCTS } from './card-filters';
import type { DeckRecord } from '$lib/database/document';

const isCore = (code: string): boolean => {
	const card = cardByCode(code);
	return card ? CORE_PRODUCTS.has(card.product) : false;
};

/** Whether every version of a deck holds only Core-Set cards; a deck with an unreadable version or
 *  no recorded cards can't be verified and does not qualify. */
function isCoreOnlyDeck(deck: DeckRecord): boolean {
	const inv = cardByCode(deck.investigator.investigatorCode);
	if (!inv || inv.alternateOfCardCode !== undefined || !CORE_PRODUCTS.has(inv.product))
		return false;
	// A recorded alternate front or back is a parallel investigator.
	if (deck.investigator.alternateFrontCode || deck.investigator.alternateBackCode) return false;
	const versions = parseDeckVersions(deck);
	if (versions.length !== deck.versions.length) return false;
	const codes = versions.flatMap((v) => v.entries.map(([code]) => code));
	return codes.length > 0 && codes.every(isCore);
}

/** Whether a campaign has decks and all of them are Core-only. */
export function isCoreOnlyCampaign(decks: DeckRecord[]): boolean {
	return decks.length > 0 && decks.every(isCoreOnlyDeck);
}
