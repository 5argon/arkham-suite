import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
import { cardByCode } from '$lib/card-data';
import { cardLabel } from '$lib/campaign/decks/card-views';
import type { CountedDecks } from '$lib/campaign/decks/deck-views';
import * as m from '$lib/paraglide/messages.js';

export interface DecksModalContent {
	title: string;
	/** Under the title: how many decks. */
	summary: string;
	decks: CountedDecks;
}

/** What a card's count opens: the card's name over its decks. */
export function cardDecksContent(
	code: string,
	decks: CountedDecks,
	summary: (counted: { count: number }) => string = m.cards_usage_used_in
): DecksModalContent {
	const card = cardByCode(code);
	return {
		title: card ? cardLabel(card) : code,
		summary: summary({ count: decks.listed.length + decks.hidden }),
		decks
	};
}

/** The decks a widget's modal shows; render it once with `<DecksModal {modal} />`. Make it while the
 *  widget initializes. */
export class DecksModalState {
	content = $state.raw<DecksModalContent | null>(null);
	#profile = getProfileContext();

	/** Whether the profile lets a count open its decks. A count that opens nothing isn't a button. */
	get available(): boolean {
		return this.#profile?.payload?.settings.showCountedDecks !== false;
	}

	open = (content: DecksModalContent) => {
		if (this.available) this.content = content;
	};

	close = () => {
		this.content = null;
	};
}
