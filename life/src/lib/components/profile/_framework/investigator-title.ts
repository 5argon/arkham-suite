import type { CardCode } from '@5argon/arkham-kohaku';
import { parallelPrinting } from '$lib/campaign/decks/card-identity';
import type { CardBack } from '$lib/campaign/decks/deck-access';
import { cardByCode } from '$lib/card-data';
import * as m from '$lib/paraglide/messages.js';

/** Whose decks a widget counts, for its title: "Daisy Walker's Parallel Back Decks". The back is said of
 *  an investigator with a parallel. */
export function decksLabel(investigator: CardCode, back: CardBack | undefined): string {
	const name = cardByCode(investigator)?.name ?? investigator;
	if (back === 'parallel') return m.framework_decks_of_parallel_back({ name });
	if (back === 'regular' && parallelPrinting(investigator))
		return m.framework_decks_of_regular_back({ name });
	return m.framework_decks_of({ name });
}
