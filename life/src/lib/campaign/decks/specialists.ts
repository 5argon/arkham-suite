/** The Specialist cards an investigator can take, by the traits on the front they play. */
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { specialistCards, specialistTraitsOf, traitsOf } from '$lib/campaign/utils/card-filters';
import { canonCardCode, parallelPrinting } from './card-identity';

export type CardFront = 'regular' | 'parallel';

function specialistsOf(front: Card | undefined): Set<CardCode> {
	const traits = front ? traitsOf(front) : [];
	return new Set(
		specialistCards()
			.filter((card) => specialistTraitsOf(card).some((t) => traits.includes(t)))
			.map((card) => canonCardCode(card.code))
	);
}

/** The Specialist cards a front of an investigator's can take, by canonical code. */
export const specialistsOnFront = (
	investigator: CardCode,
	front: CardFront
): ReadonlySet<CardCode> =>
	specialistsOf(front === 'parallel' ? parallelPrinting(investigator) : cardByCode(investigator));

/** Whether an investigator's parallel front has traits that change them (Jim Culver's is Cursed). */
export function parallelChangesSpecialists(investigator: CardCode): boolean {
	if (!parallelPrinting(investigator)) return false;
	const regular = specialistsOnFront(investigator, 'regular');
	const parallel = specialistsOnFront(investigator, 'parallel');
	return regular.size !== parallel.size || [...parallel].some((code) => !regular.has(code));
}
