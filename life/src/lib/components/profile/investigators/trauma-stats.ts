/** The counts of the Death and Insanity widget: each opens its decks with each one's trauma line beside it. */
import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
import type { Stat } from '$lib/components/profile/_primitives';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';

/** Makes a count of `decks` that opens those of them it is about. */
export function traumaStats(
	decks: DeckHistoryEntry[],
	source: CountSource,
	/** The investigator over what a count opens, on their page. */
	name: string | null
) {
	return (label: string, value: number, has: (d: DeckHistoryEntry) => boolean): Stat => {
		const count = decks.filter(has).length;
		return {
			label,
			value,
			decks: () => ({
				title: name ? `${name} · ${label}` : label,
				summary: m.cards_decks({ count }),
				decks: {
					...countedDecks(source, count, (d) => decks.includes(d) && has(d)),
					traumaLine: true
				}
			})
		};
	};
}
