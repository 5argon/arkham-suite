/** Where a widget of the deck pages finds its decks and counts. */
import type { CardCode } from '@5argon/arkham-kohaku';
import { canonCardCode, hasParallelBack } from '$lib/campaign/decks/card-identity';
import type { CardBack } from '$lib/campaign/decks/deck-access';
import {
	careerOf,
	countedDecks,
	decksOf,
	type CountedDecks,
	type DeckSource
} from '$lib/campaign/decks/deck-views';
import { shows } from '$lib/campaign/profile/profile-settings';
import type { CardCount, DeckHistoryEntry } from '$lib/profile/profile-types';
import type { RenderContext } from './widget-renderer';

/** Whether a deck-page widget shows what comes from campaign records (wins, endings). */
export const campaignsShown = (c: RenderContext): boolean => shows('campaigns', c.payload.settings);

/** Where a count finds its decks; an investigator's page counts theirs. */
export const deckSource = (c: RenderContext): DeckSource => ({
	decks: c.investigator ? decksOf(c.payload, c.investigator) : c.payload.deckHistory,
	campaigns: campaignsShown(c)
});

export const onBack =
	(back: CardBack) =>
	(d: DeckHistoryEntry): boolean =>
		hasParallelBack(d.parallel) === (back === 'parallel');

/** What an investigator's decks with a back ran; the regular back's are all of theirs less the
 *  parallel's. */
export function ranOnBack(c: RenderContext, back: CardBack): CardCount[] {
	const career = careerOf(c.payload, c.investigator);
	if (!career) return [];
	if (back === 'parallel') return career.parallelBackCards;
	const parallel = new Map(career.parallelBackCards.map((x) => [x.code, x.decks]));
	return career.cards.flatMap(({ code, decks }) => {
		const regular = decks - (parallel.get(code) ?? 0);
		return regular > 0 ? [{ code, decks: regular }] : [];
	});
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
