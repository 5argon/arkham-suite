import {
	PUBLIC_CARD_TAG_SEARCH,
	PUBLIC_MAJOR_LEAGUE_ARKHAM,
	PUBLIC_PLAYER_CARDS_ONLY,
	PUBLIC_WIDGET_EDITING
} from '$app/env/public';

/**
 * Build-time switches (src/env.ts). Both are fixed when the site is built: the deploy script sets
 * them, and a local `.env` can flip them while developing.
 */

/**
 * The player-cards-only release: no campaigns or standalones. Their entry points stay visible but
 * greyed out as coming soon (`ComingSoon.svelte`); what only shows campaign data is hidden.
 */
export const playerCardsOnly: boolean = PUBLIC_PLAYER_CARDS_ONLY;

/** A widget's search that asks card tags, on arkham-starter.com. Off while the tags are not public: such
 *  a widget has no search. */
export const cardTagSearch: boolean = PUBLIC_CARD_TAG_SEARCH;

/** Users can customize widget layouts. Off: every page shows its default layout. */
export const widgetEditing: boolean = PUBLIC_WIDGET_EDITING;

/** Major League Arkham: the New Standalone Archive tab, a round's score, its badge, the season pages,
 *  the Compile Settings section and the guide page. Off, none of it shows anywhere and a round is an
 *  ordinary standalone; a compiled profile still carries its seasons. */
export const majorLeagueArkham: boolean = PUBLIC_MAJOR_LEAGUE_ARKHAM;
