/** What each player card does, read from its full text by `scripts/card-roles.mjs` (the bundled
 *  card data has the text stripped). A role is what the card does at the table; a theme is what a
 *  deck built around it is doing. */
import type { CardCode } from '@5argon/arkham-kohaku';
import data from '$lib/data/card-roles.json';

/** The play roles, in the order every per-role array uses. */
export const CARD_ROLES = [
	'fight',
	'clue',
	'evade',
	'move',
	'economy',
	'draw',
	'survive',
	'control',
	'support'
] as const;
export type CardRole = (typeof CARD_ROLES)[number];

const TAGS: readonly string[] = data.tags;
const CARDS = data.cards as Record<CardCode, number[]>;
const ROLE_INDEX = CARD_ROLES.map((r) => TAGS.indexOf(r));

const _tagSets = new Map<CardCode, ReadonlySet<string>>();
/** Every role and theme of a card; empty for a card the table doesn't know. */
export function cardTags(code: CardCode): ReadonlySet<string> {
	let set = _tagSets.get(code);
	if (!set) {
		set = new Set((CARDS[code] ?? []).map((i) => TAGS[i]));
		_tagSets.set(code, set);
	}
	return set;
}

/** Indices into {@link CARD_ROLES} of the roles a card has. */
export function cardRoleIndices(code: CardCode): number[] {
	const tags = CARDS[code];
	if (!tags) return [];
	const out: number[] = [];
	ROLE_INDEX.forEach((tagIndex, role) => {
		if (tags.includes(tagIndex)) out.push(role);
	});
	return out;
}
