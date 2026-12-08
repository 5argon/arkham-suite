/** An investigator added to a record without a deck, with the faces it was played with. */
import { Product, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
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
	/** The deckbuilding choices the back asks for, null until made. */
	choices: DeckChoices;
}

export interface DeckChoices {
	/** One class, or the first of two. */
	faction: string | null;
	/** The second of two classes. */
	faction2: string | null;
	option: string | null;
	deckSize: number | null;
}

export const NO_CHOICES: DeckChoices = {
	faction: null,
	faction2: null,
	option: null,
	deckSize: null
};

/** What the back a deck is built on asks for: the classes to pick one or two from, the options and
 *  the deck sizes. A parallel back can ask where the original doesn't (parallel Wendy Adams). */
export interface DeckChoiceAsk {
	/** One list per class to pick: two for an investigator taking two classes. */
	factions: string[][];
	options: string[];
	deckSizes: number[];
}

export function choicesAsked(
	pick: Pick<InvestigatorPick, 'code' | 'parallel' | 'back'>
): DeckChoiceAsk {
	const back = cardByCode(pick.parallel && pick.back === 'parallel' ? pick.parallel : pick.code);
	const deckOptions = back?.deckOptions ?? [];
	return {
		factions: deckOptions.flatMap((o) => (o.factionSelect ? [o.factionSelect as string[]] : [])),
		options: deckOptions.flatMap((o) =>
			(o.optionSelect ?? []).flatMap((x) => (x.id ? [x.id] : []))
		),
		deckSizes: deckOptions.flatMap((o) => o.deckSizeSelect ?? [])
	};
}

/** The pick a searched card makes: a parallel card picks its original investigator with both
 *  parallel faces, any other card picks itself with its own faces. Either can be changed after. */
export function pickInvestigator(card: Card): InvestigatorPick {
	if (card.product === Product.ParallelInvestigators && card.alternateOfCardCode) {
		return {
			code: card.alternateOfCardCode,
			parallel: card.code,
			front: 'parallel',
			back: 'parallel',
			choices: NO_CHOICES
		};
	}
	const parallel = parallelPrinting(canonInvestigator(card.code))?.code ?? null;
	return { code: card.code, parallel, front: 'original', back: 'original', choices: NO_CHOICES };
}

/** The pick as a deck's investigator, the way ArkhamDB writes it: the original investigator, with
 *  the parallel as the alternate front or back, and its deckbuilding choices (two classes as
 *  `faction_1` and `faction_2`, one as `faction_selected`). */
export function pickedInvestigator(pick: InvestigatorPick): DeckInvestigator {
	const face = (side: InvestigatorSide) =>
		pick.parallel && side === 'parallel' ? pick.parallel : null;
	const { faction, faction2, option, deckSize } = pick.choices;
	const two = choicesAsked(pick).factions.length > 1;
	return {
		investigatorCode: pick.code,
		alternateFrontCode: face(pick.front),
		alternateBackCode: face(pick.back),
		factionSelected: two ? null : faction,
		faction1: two ? faction : null,
		faction2: two ? faction2 : null,
		optionSelected: option,
		deckSizeSelected: deckSize
	};
}
