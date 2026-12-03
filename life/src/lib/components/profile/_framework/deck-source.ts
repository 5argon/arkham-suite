/** Where a widget of the deck pages finds its decks and counts. */
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import {
	canonCardCode,
	hasParallelBack,
	hasParallelFront,
	parallelPrinting
} from '$lib/campaign/decks/card-identity';
import type { CardBack } from '$lib/campaign/decks/deck-access';
import type { CardFront } from '$lib/campaign/decks/specialists';
import {
	careerOf,
	countedDecks,
	decksOf,
	type CountedDecks,
	type DeckSource
} from '$lib/campaign/decks/deck-views';
import { shows } from '$lib/campaign/profile/profile-settings';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { CardCount, DeckHistoryEntry } from '$lib/profile/profile-types';
import type { RenderContext } from './widget-renderer';

/** Whether a deck-page widget shows what comes from campaign records (wins, endings). */
export const campaignsShown = (c: RenderContext): boolean => shows('campaigns', c.payload.settings);

/** Where a count finds its decks; an investigator's page counts theirs. */
export const deckSource = (c: RenderContext): DeckSource => ({
	decks: c.investigator ? decksOf(c.payload, c.investigator) : c.payload.deckHistory,
	campaigns: campaignsShown(c)
});

/** The page's investigator's parallel printing, when owned: a profile without the product shows nothing
 *  about parallels, even where a deck used one. */
export function ownedParallel(
	c: Pick<RenderContext, 'payload' | 'investigator'>
): Card | undefined {
	const parallel = c.investigator ? parallelPrinting(c.investigator) : undefined;
	return parallel && isCardOwned(parallel.product, c.payload.settings.ownedProducts)
		? parallel
		: undefined;
}

const onBack =
	(back: CardBack) =>
	(d: DeckHistoryEntry): boolean =>
		hasParallelBack(d.parallel) === (back === 'parallel');

/** Counts less the counts of some of their decks. */
function lessCounts(all: CardCount[], some: CardCount[]): CardCount[] {
	const counted = new Map(some.map((x) => [x.code, x.decks]));
	return all.flatMap(({ code, decks }) => {
		const rest = decks - (counted.get(code) ?? 0);
		return rest > 0 ? [{ code, decks: rest }] : [];
	});
}

/** What an investigator's decks with a back ran; the regular back's are all of theirs less the
 *  parallel's. */
export function ranOnBack(c: RenderContext, back: CardBack): CardCount[] {
	const career = careerOf(c.payload, c.investigator);
	if (!career) return [];
	return back === 'parallel'
		? career.parallelBackCards
		: lessCounts(career.cards, career.parallelBackCards);
}

/** The decks with a back behind a card's count, for the count to open. */
export const decksOnBack =
	(c: RenderContext, back: CardBack) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = ranOnBack(c, back).find((x) => x.code === code)?.decks;
		return countedDecks(
			deckSource(c),
			total ?? 0,
			(d) => onBack(back)(d) && d.cards.includes(code)
		);
	};

/** What an investigator's decks with a front ran, on either back; the regular front's are all of theirs
 *  less the parallel's. */
export function ranOnFront(c: RenderContext, front: CardFront): CardCount[] {
	const career = careerOf(c.payload, c.investigator);
	if (!career) return [];
	return front === 'parallel'
		? career.parallelFrontCards
		: lessCounts(career.cards, career.parallelFrontCards);
}

/** The decks with a front behind a card's count, for the count to open. */
export const decksOnFront =
	(c: RenderContext, front: CardFront) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = ranOnFront(c, front).find((x) => x.code === code)?.decks;
		return countedDecks(
			deckSource(c),
			total ?? 0,
			(d) => hasParallelFront(d.parallel) === (front === 'parallel') && d.cards.includes(code)
		);
	};
