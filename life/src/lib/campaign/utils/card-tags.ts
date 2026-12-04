/** What cards do, from the tags package: `$lib/data/card-tags.json` is its compiled JSON, copied here by
 *  `yarn release` in `tags`. An id is a tag, or a compound of them when it starts with `c-`. Lists of cards
 *  ask these ids, never the card text. */
import type { Card } from '@5argon/arkham-kohaku';
import cardTags from '$lib/data/card-tags.json';

const TAGS = new Map<string, ReadonlySet<string>>(
	Object.entries(cardTags as Record<string, string[]>).map(([code, ids]) => [code, new Set(ids)])
);

const NO_TAGS: ReadonlySet<string> = new Set();

/** Every id a filter was made for, so a test can tell one the data doesn't have. */
export const askedTags = new Set<string>();

/** Has any of these tags or compounds. */
export function hasTag(...ids: string[]): (c: Card) => boolean {
	for (const id of ids) askedTags.add(id);
	return (c) => {
		const tags = TAGS.get(c.code) ?? NO_TAGS;
		return ids.some((id) => tags.has(id));
	};
}

/** Whether the tags package knows the card. */
export const isTagged = (c: Card): boolean => TAGS.has(c.code);

/** Whether any card has the tag or compound. */
export function isKnownTag(id: string): boolean {
	for (const tags of TAGS.values()) if (tags.has(id)) return true;
	return false;
}
