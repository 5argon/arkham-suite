/** An investigator added to a record without a deck, with the faces it was played with. */
import { Product, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { canonInvestigator, parallelPrinting } from '$lib/campaign/decks/card-identity';
import type { DeckInvestigator } from '$lib/database/document';

export type InvestigatorSide = 'original' | 'parallel';

export interface InvestigatorPick {
	/** The printing recorded as the investigator; never the parallel. */
	code: CardCode;
	/** The investigator's parallel printing, when it has one. */
	parallel: CardCode | null;
	front: InvestigatorSide;
	back: InvestigatorSide;
}

/** The pick a searched card makes: a parallel card picks its original investigator with both
 *  parallel faces, any other card picks itself with its own faces. Either can be changed after. */
export function pickInvestigator(card: Card): InvestigatorPick {
	if (card.product === Product.ParallelInvestigators && card.alternateOfCardCode) {
		return {
			code: card.alternateOfCardCode,
			parallel: card.code,
			front: 'parallel',
			back: 'parallel'
		};
	}
	const parallel = parallelPrinting(canonInvestigator(card.code))?.code ?? null;
	return { code: card.code, parallel, front: 'original', back: 'original' };
}

/** The pick as a deck's investigator, the way ArkhamDB writes it: the original investigator, with
 *  the parallel as the alternate front or back. */
export function pickedInvestigator(pick: InvestigatorPick): DeckInvestigator {
	const face = (side: InvestigatorSide) =>
		pick.parallel && side === 'parallel' ? pick.parallel : null;
	return {
		investigatorCode: pick.code,
		alternateFrontCode: face(pick.front),
		alternateBackCode: face(pick.back),
		factionSelected: null,
		faction1: null,
		faction2: null,
		optionSelected: null,
		deckSizeSelected: null
	};
}
