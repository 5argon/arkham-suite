/** What cards do, from the tags package: `$lib/data/card-tags.json` is its compiled JSON, copied here by
 *  `yarn release` in `tags`. An id is a tag, or a compound of them when it starts with `c-`. Lists of cards
 *  ask these ids, never the card text. */
import type { Card } from '@5argon/arkham-kohaku';
import cardTags from '$lib/data/card-tags.json';

/** An upgrade of a customizable card, with the ids the printed card lacks. */
interface UpgradeTags {
	/** Index among the card's customization options. */
	option: number;
	tags: string[];
}

const { cards, upgrades } = cardTags as {
	/** A customizable card has the ids of all its upgrades here. */
	cards: Record<string, string[]>;
	upgrades: Record<string, UpgradeTags[]>;
};

const TAGS = new Map<string, ReadonlySet<string>>(
	Object.entries(cards).map(([code, ids]) => [code, new Set(ids)])
);

const NO_TAGS: ReadonlySet<string> = new Set();

/** The ids of a customizable card in one form. */
const FORM_TAGS = new WeakMap<Card, ReadonlySet<string>>();

/** Leaves a form of a customizable card the ids of its printed text, and of one option when given. */
export function narrowTags(form: Card, option?: number): void {
	const ofUpgrades = upgrades[form.code] ?? [];
	const own = ofUpgrades.find((u) => u.option === option)?.tags ?? [];
	const others = new Set(ofUpgrades.flatMap((u) => u.tags));
	for (const id of own) others.delete(id);
	FORM_TAGS.set(
		form,
		new Set([...(TAGS.get(form.code) ?? NO_TAGS)].filter((id) => !others.has(id)))
	);
}

/** Every id a filter was made for, so a test can tell one the data doesn't have. */
export const askedTags = new Set<string>();

/** Has any of these tags or compounds. A customizable card has what any of its upgrades gives, one of its
 *  forms only what that form has (`cardForms`). */
export function hasTag(...ids: string[]): (c: Card) => boolean {
	for (const id of ids) askedTags.add(id);
	return (c) => {
		const tags = FORM_TAGS.get(c) ?? TAGS.get(c.code) ?? NO_TAGS;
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
