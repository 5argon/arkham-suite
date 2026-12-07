/** The counts of the Fates widget: each opens its decks with each one's fate beside it. */
import { countedDecks, type DeckSource } from '$lib/campaign/decks/deck-views';
import { fateLabel } from '$lib/campaign/decks/deck-fate-label';
import type { Stat } from '$lib/components/profile/_primitives';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';

/** Makes a count of `decks` that opens those of them it is about. */
export function fateStats(
	decks: DeckHistoryEntry[],
	source: DeckSource,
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
					figure: (d) => (d.fate ? fateLabel(d.fate) : '')
				}
			})
		};
	};
}
