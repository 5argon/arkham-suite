/** The sums over decklists (`DeckTotals`) and how they add up. */
import type { DeckTotals } from '$lib/profile/profile-types';

export function emptyDeckTotals(): DeckTotals {
	return {
		withList: 0,
		size: 0
	};
}

/** Adds `b` into `a`. */
function addDeckTotals(a: DeckTotals, b: DeckTotals): DeckTotals {
	a.withList += b.withList;
	a.size += b.size;
	return a;
}

export function sumDeckTotals(list: DeckTotals[]): DeckTotals {
	return list.reduce(addDeckTotals, emptyDeckTotals());
}
