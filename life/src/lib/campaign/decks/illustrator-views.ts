/** An illustrator's cards for the Illustrator widgets. Printings of a card can have different
 *  illustrators: a deck that ran any of them counts for each, and each shows their own printing. */
import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
import type { CardItem } from '@5argon/arkham-life-ui';
import { printingBy, type Illustrator } from '$lib/campaign/utils/illustrators';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { canonCardCode, cardPrintings, investigatorPrintings } from './card-identity';
import { litItem, trackedCanonCards } from './card-views';
import { trackedInvestigatorRoster } from './investigator-views';

export interface IllustratorItems {
	/** Assets, events and skills. */
	cards: CardItem[];
	investigators: CardItem[];
}

/** A card's printings, the one its decks count under first, those of no box of their own last. */
function printingsOf(code: CardCode): Card[] {
	const canon = canonCardCode(code);
	return [...cardPrintings(code)].sort(
		(a, b) =>
			Number(b.code === canon) - Number(a.code === canon) ||
			Number(!!a.hidden) - Number(!!b.hidden) ||
			a.code.localeCompare(b.code)
	);
}

/** What an illustrator painted among the cards there are to use, owned or played, lit by the decks. */
export function illustratorItems(
	illustrator: Illustrator,
	payload: Pick<ProfilePayload, 'cardStats' | 'investigatorCareers'>,
	trackedProducts: Product[] | null
): IllustratorItems {
	const lit = (printings: Card[], decks: number): CardItem[] => {
		const printing = printingBy(illustrator, printings);
		return printing ? [litItem(printing, decks)] : [];
	};
	return {
		cards: trackedCanonCards(trackedProducts, null).flatMap((c) =>
			lit(printingsOf(c.code), payload.cardStats[c.code]?.decks ?? 0)
		),
		investigators: trackedInvestigatorRoster(
			trackedProducts,
			null,
			payload.investigatorCareers
		).flatMap((r) => lit(investigatorPrintings(r.card.code), r.decks))
	};
}
