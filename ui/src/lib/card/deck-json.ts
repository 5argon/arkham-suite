import type { AhdbDeck, service } from '@5argon/arkham-kohaku';
import * as m from '../paraglide/messages.js';

/**
 * Reads a deck file in ArkhamDB's deck JSON format, which arkham.build's deck export also uses. A
 * file holds one deck, or an array of them.
 *
 * Each deck comes in alone: `previous_deck` and `next_deck` are cleared, because the versions they
 * point at are not in the file. arkham.build's export already leaves them empty.
 *
 * Throws an `Error` saying what is wrong when the text is not a deck.
 */
export function parseDeckJson(text: string): service.LinkedAhdbDeck[] {
	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch {
		throw new Error(m.form_deck_file_not_json());
	}
	const list = Array.isArray(data) ? data : [data];
	if (list.length === 0) throw new Error(m.form_deck_file_not_deck());
	return list.map((item) => ({ deck: toAhdbDeck(item) }));
}

/** A deck needs an id, an investigator and a card list; the rest has defaults. */
function toAhdbDeck(item: unknown): AhdbDeck {
	if (typeof item !== 'object' || item === null || Array.isArray(item))
		throw new Error(m.form_deck_file_not_deck());
	const d = item as Record<string, unknown>;
	if (
		(typeof d.id !== 'number' && typeof d.id !== 'string') ||
		typeof d.investigator_code !== 'string' ||
		!isQuantities(d.slots)
	)
		throw new Error(m.form_deck_file_not_deck());

	const text = (v: unknown) => (typeof v === 'string' ? v : '');
	const numberOrNull = (v: unknown) => (typeof v === 'number' ? v : null);
	const quantities = (v: unknown) => (isQuantities(v) ? v : {});
	const now = new Date().toISOString();
	return {
		id: d.id,
		name: text(d.name),
		date_creation: text(d.date_creation) || now,
		date_update: text(d.date_update) || text(d.date_creation) || now,
		description_md: text(d.description_md),
		user_id: numberOrNull(d.user_id),
		investigator_code: d.investigator_code,
		investigator_name: text(d.investigator_name),
		slots: d.slots,
		sideSlots: quantities(d.sideSlots),
		ignoreDeckLimitSlots: quantities(d.ignoreDeckLimitSlots),
		version: text(d.version),
		xp: numberOrNull(d.xp),
		xp_spent: numberOrNull(d.xp_spent),
		xp_adjustment: numberOrNull(d.xp_adjustment),
		exile_string: typeof d.exile_string === 'string' ? d.exile_string : null,
		taboo_id: numberOrNull(d.taboo_id),
		meta: text(d.meta),
		tags: text(d.tags),
		previous_deck: null,
		next_deck: null,
		problem: typeof d.problem === 'string' ? d.problem : null
	};
}

function isQuantities(v: unknown): v is Record<string, number> {
	return (
		typeof v === 'object' &&
		v !== null &&
		!Array.isArray(v) &&
		Object.values(v).every((n) => typeof n === 'number')
	);
}
