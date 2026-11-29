/** Campaign log keys shared by the codec and the builders. A full key is `"section.id"`. */

const NOTE_PREFIX = 'campaign_notes.';

/** A bare note id means `campaign_notes.<id>`; anything with a dot is already a full log key. */
export function noteKey(id: string): string {
	return id.includes('.') ? id : NOTE_PREFIX + id;
}

/** The Dream-Eaters setup flags: interconnected play vs one half played alone. */
export const INTERCONNECTED_KEY = 'hidden.interconnected_campaign';
export const HALF_CAMPAIGN_KEY = 'hidden.half_campaign';
