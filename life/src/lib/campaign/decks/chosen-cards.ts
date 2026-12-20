/** Cards an investigator's deck chooses among, at deck creation or also later. They are signature cards,
 *  so the deck scan counts them apart from the cards a deck is built of. */
import type { CardCode } from '@5argon/arkham-kohaku';
import { hasParallelFront, type ParallelSides } from './card-identity';

interface Choice {
	codes: CardCode[];
	/** The sides of the investigator's card that offer them; any when unset. */
	offered?: (sides: ParallelSides) => boolean;
	/** More can be added after deck creation. */
	later?: boolean;
}

const CHOICES: Record<CardCode, Choice> = {
	// Roland Banks's Directives: three, on the parallel front.
	'01001': { codes: ['90025', '90026', '90027', '90028', '90029'], offered: hasParallelFront },
	// Lily Chen's Disciplines: one, and another for every 15 experience.
	'08010': { codes: ['08011a', '08012a', '08013a', '08014a'], later: true }
};

/** The cards an investigator chooses among, by canonical investigator. */
export const choosableCards = (investigator: CardCode): CardCode[] =>
	CHOICES[investigator]?.codes ?? [];

/** Whether an investigator can add more of them after deck creation. */
export const choosesLater = (investigator: CardCode): boolean => !!CHOICES[investigator]?.later;

export interface ChosenCards {
	/** Those in any version. */
	all: CardCode[];
	/** Those added after the first version that has any. */
	later: CardCode[];
}

/** The cards a deck chose, from each version's cards in order. */
export function chosenCards(
	investigator: CardCode,
	sides: ParallelSides,
	versions: Iterable<CardCode>[]
): ChosenCards {
	const choice = CHOICES[investigator];
	if (!choice || choice.offered?.(sides) === false) return { all: [], later: [] };
	const held = versions.map((v) => {
		const cards = new Set(v);
		return choice.codes.filter((code) => cards.has(code));
	});
	const first = held.find((codes) => codes.length) ?? [];
	const all = choice.codes.filter((code) => held.some((codes) => codes.includes(code)));
	return { all, later: choice.later ? all.filter((code) => !first.includes(code)) : [] };
}
