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

/** The counted codes, most first (code order on ties), cut to `cap`. */
export function topCounts(map: Map<CardCode, number>, cap = Infinity): CardCount[] {
	return [...map]
		.map(([code, decks]) => ({ code, decks }))
		.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
		.slice(0, cap);
}
