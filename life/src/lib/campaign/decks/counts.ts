/** Counting helpers of the deck scan: a tally per code, and its ranking. */
import type { CardCode } from '@5argon/arkham-kohaku';
import type { CardCount } from '$lib/profile/profile-types';

/** Adds `by` to `map`'s count for `key`. */
export const bump = <K>(map: Map<K, number>, key: K, by = 1) =>
	map.set(key, (map.get(key) ?? 0) + by);

/** Adds one to the count for `key` in the group `group`. */
export function bumpIn<G, K>(groups: Map<G, Map<K, number>>, group: G, key: K): void {
	let map = groups.get(group);
	if (!map) groups.set(group, (map = new Map()));
	bump(map, key);
}

/** The key of what a deck unlocked on a customizable card: the option indexes in order, joined by
 *  commas, '' for none. */
export const unlockedKey = (options: readonly number[]): string =>
	[...options].sort((a, b) => a - b).join(',');

/** Customizable card → its decks by unlocked key, counted. */
export type UnlockedCounts = Map<CardCode, Map<string, number>>;

/** Adds one deck that unlocked `key` on `code`. */
export function bumpUnlocked(counts: UnlockedCounts, code: CardCode, key: string): void {
	let keys = counts.get(code);
	if (!keys) counts.set(code, (keys = new Map()));
	bump(keys, key);
}

/** The counted codes, most first (code order on ties), cut to `cap`; a customizable card with its decks
 *  by what they unlocked. */
export function topCounts(
	map: Map<CardCode, number>,
	cap = Infinity,
	unlocked?: UnlockedCounts
): CardCount[] {
	return [...map]
		.map(([code, decks]) => {
			const keys = unlocked?.get(code);
			return keys ? { code, decks, unlocked: Object.fromEntries(keys) } : { code, decks };
		})
		.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
		.slice(0, cap);
}
