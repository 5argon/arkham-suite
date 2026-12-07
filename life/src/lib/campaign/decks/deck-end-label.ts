/** How a campaign took an investigator out, in words. */
import * as m from '$lib/paraglide/messages.js';
import type { DeckEnd } from './deck-trauma';

export const DECK_END_LABEL: Record<DeckEnd, () => string> = {
	killed: m.investigators_death_insanity_killed,
	insane: m.investigators_death_insanity_insane,
	devoured: m.investigators_death_insanity_devoured
};
