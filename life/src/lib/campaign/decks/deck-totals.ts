/** The sums over decklists (`DeckTotals`) and how they add up. */
import type { DeckTotals } from '$lib/profile/profile-types';
import { CARD_ROLES } from './card-roles';

export function emptyDeckTotals(): DeckTotals {
	return {
		lists: 0,
		size: 0,
		roles: CARD_ROLES.map(() => 0),
		types: [0, 0, 0],
		costs: [0, 0, 0, 0, 0, 0],
		costed: 0,
		costSum: 0,
		levels: [0, 0, 0, 0, 0, 0],
		icons: [0, 0, 0, 0, 0]
	};
}

/** Adds `b` into `a`. */
function addDeckTotals(a: DeckTotals, b: DeckTotals): DeckTotals {
	a.lists += b.lists;
	a.size += b.size;
	b.roles.forEach((n, i) => (a.roles[i] = (a.roles[i] ?? 0) + n));
	b.types.forEach((n, i) => (a.types[i] += n));
	b.costs.forEach((n, i) => (a.costs[i] = (a.costs[i] ?? 0) + n));
	a.costed += b.costed;
	a.costSum += b.costSum;
	b.levels.forEach((n, i) => (a.levels[i] = (a.levels[i] ?? 0) + n));
	b.icons.forEach((n, i) => (a.icons[i] += n));
	return a;
}

export function sumDeckTotals(list: DeckTotals[]): DeckTotals {
	return list.reduce(addDeckTotals, emptyDeckTotals());
}
