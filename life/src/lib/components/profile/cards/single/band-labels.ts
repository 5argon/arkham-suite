import { XP_BANDS } from '$lib/campaign/decks/single-card';
import * as m from '$lib/paraglide/messages.js';

/** An XP band's name under a chart about XP: "10–19", the last "30+". */
export const bandLabel = (i: number): string =>
	i < XP_BANDS.length - 1
		? m.cards_single_band_range({ from: XP_BANDS[i], to: XP_BANDS[i + 1] - 1 })
		: m.cards_single_band_over({ from: XP_BANDS[i] });
