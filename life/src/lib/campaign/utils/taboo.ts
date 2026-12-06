/** The latest taboo list, which a profile counts when its `taboo` setting is on: each card as both its
 *  printed text and this list's, and the cards it forbids. */
import type { Card, CardCode, Taboo } from '@5argon/arkham-kohaku';
import { loadAllTabooLists } from '$lib/card-data';
import { canonCardCode } from '$lib/campaign/decks/card-identity';

let latest: Taboo | undefined;

/** The taboo list most recently in force. */
export function latestTaboo(): Taboo {
	latest ??= [...loadAllTabooLists()]
		.sort((a, b) => a.date_start.localeCompare(b.date_start))
		.at(-1)!;
	return latest;
}

let forbidden: ReadonlySet<CardCode> | undefined;

/** Forbidden by the latest taboo list (no copy may be in a deck), by canonical code. */
export function isForbidden(card: Card): boolean {
	forbidden ??= new Set(
		latestTaboo()
			.cards.filter((c) => c.deck_limit === 0)
			.map((c) => canonCardCode(c.code as CardCode))
	);
	return forbidden.has(canonCardCode(card.code));
}
