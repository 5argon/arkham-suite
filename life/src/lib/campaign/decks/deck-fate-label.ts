/** A recorded fate in words, for a deck's line in a list and the archive's deck panel. */
import * as m from '$lib/paraglide/messages.js';
import type { DeckEnd, DeckFate } from './deck-fate';

export const DECK_END_LABEL: Record<DeckEnd, () => string> = {
	killed: m.investigators_fates_killed,
	insane: m.investigators_fates_insane,
	devoured: m.investigators_fates_devoured
};

/** "Killed · 2 physical · 1 mental"; empty for a fate that holds nothing. */
export function fateLabel(fate: DeckFate): string {
	return [
		fate.end ? DECK_END_LABEL[fate.end]() : '',
		fate.physical ? m.investigators_fates_physical_count({ count: fate.physical }) : '',
		fate.mental ? m.investigators_fates_mental_count({ count: fate.mental }) : ''
	]
		.filter(Boolean)
		.join(' · ');
}
