import { PUBLIC_PLAYER_CARDS_ONLY, PUBLIC_WIDGET_EDITING } from '$app/env/public';

/**
 * Build-time switches (src/env.ts). Both are fixed when the site is built: the deploy script sets
 * them, and a local `.env` can flip them while developing.
 */

/**
 * The player-cards-only release: no campaigns or standalones. Their entry points stay visible but
 * greyed out as coming soon (`ComingSoon.svelte`); what only shows campaign data is hidden.
 */
export const playerCardsOnly: boolean = PUBLIC_PLAYER_CARDS_ONLY;

/** Users can customize widget layouts. Off: every page shows its default layout. */
export const widgetEditing: boolean = PUBLIC_WIDGET_EDITING;
