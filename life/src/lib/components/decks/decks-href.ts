import { GUESTS, type DeckOwner } from '$lib/database/deck-list';

/** The URL slugs of the decks no player has and of the guests' decks; player codes are upper case,
 *  so neither can be one. */
export const NO_PLAYER_SLUG = 'no-player';
export const GUESTS_SLUG = 'guests';

/** A player's Decks page, or the page of the decks no player has, or of the guests' decks. */
export const decksHref = (owner: DeckOwner): string =>
	`/decks/${owner === GUESTS ? GUESTS_SLUG : (owner ?? NO_PLAYER_SLUG)}`;
