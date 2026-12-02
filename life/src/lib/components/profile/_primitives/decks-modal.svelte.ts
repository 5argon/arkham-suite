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
export function cardDecksContent(code: string, decks: CountedDecks): DecksModalContent {
	const card = cardByCode(code);
	const count = decks.listed.length + decks.hidden;
	return {
		title: card ? cardLabel(card) : code,
		summary: m.cards_usage_used_in({ count }),
		decks
	};
}

/** The decks a widget's modal shows; render it once with `<DecksModal {modal} />`. */
export class DecksModalState {
	content = $state.raw<DecksModalContent | null>(null);

	open = (content: DecksModalContent) => {
		this.content = content;
	};

	close = () => {
		this.content = null;
	};
}
