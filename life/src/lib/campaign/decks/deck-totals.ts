/** The sums over decklists (`DeckTotals`) and how they add up. */
import type { DeckTotals } from '$lib/profile/profile-types';

export function emptyDeckTotals(): DeckTotals {
	return {
		lists: 0,
		size: 0,
		icons: [0, 0, 0, 0, 0]
	};
}

/** Adds `b` into `a`. */
function addDeckTotals(a: DeckTotals, b: DeckTotals): DeckTotals {
	a.lists += b.lists;
	a.size += b.size;
	b.icons.forEach((n, i) => (a.icons[i] += n));
	return a;
}

export function sumDeckTotals(list: DeckTotals[]): DeckTotals {
	return list.reduce(addDeckTotals, emptyDeckTotals());
}
