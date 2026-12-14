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

/** Card → its decks that hold it as the latest taboo list has it, and of those, by unlocked key. */
export type TabooCounts = Map<CardCode, { decks: number; unlocked: Map<string, number> }>;

/** Adds one deck that holds `code` as its latest taboo version; `key` is what it unlocked on a
 *  customizable card. */
export function bumpTaboo(counts: TabooCounts, code: CardCode, key: string | undefined): void {
	let held = counts.get(code);
	if (!held) counts.set(code, (held = { decks: 0, unlocked: new Map() }));
	held.decks++;
	if (key !== undefined) bump(held.unlocked, key);
}

/** The `taboo` field of a card's count, left out when no deck holds the taboo version. */
export const tabooField = (counts: TabooCounts | undefined, code: CardCode) => {
	const held = counts?.get(code);
	if (!held) return {};
	return {
		taboo: {
			decks: held.decks,
			...(held.unlocked.size ? { unlocked: Object.fromEntries(held.unlocked) } : {})
		}
	};
};

/** The counted codes, most first (code order on ties), cut to `cap`; a customizable card with its decks
 *  by what they unlocked, and a card of the latest taboo list with its decks holding that version. */
export function topCounts(
	map: Map<CardCode, number>,
	cap = Infinity,
	unlocked?: UnlockedCounts,
	taboo?: TabooCounts
): CardCount[] {
	return [...map]
		.map(([code, decks]): CardCount => {
			const keys = unlocked?.get(code);
			return {
				code,
				decks,
				...(keys ? { unlocked: Object.fromEntries(keys) } : {}),
				...tabooField(taboo, code)
			};
		})
		.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
		.slice(0, cap);
}
