/** What cards do, from the tags package: `$lib/data/card-tags.json` is its compiled JSON, copied here by
 *  `yarn release` in `tags`, and `card-tag-details.json` the same tags with their details (how much,
 *  which skill). An id is a tag, or a compound of them when it starts with `c-`. Lists of cards ask these
 *  ids, never the card text. */
import type { Card } from '@5argon/arkham-kohaku';
import cardTags from '$lib/data/card-tags.json';
import cardTagDetails from '$lib/data/card-tag-details.json';

/** An upgrade of a customizable card, with the ids the printed card lacks. */
interface UpgradeTags {
	/** Index among the card's customization options. */
	option: number;
	name: string;
	tags: string[];
}

/** A tag of a card with its details: `{ type: "chaos-bag-add-curse", value: 2 }`. */
export interface TagDetail {
	type: string;
	/** The upgrade of a customizable card that gives it. */
	upgrade?: string;
	[detail: string]: unknown;
}

const DETAILS = cardTagDetails as unknown as Record<string, TagDetail[]>;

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
/** The upgrade a form of a customizable card has, null for the printed one. */
const FORM_UPGRADE = new WeakMap<Card, string | null>();

/** Leaves a form of a customizable card the ids of its printed text, and of one option when given. */
export function narrowTags(form: Card, option?: number): void {
	const ofUpgrades = upgrades[form.code] ?? [];
	const upgrade = ofUpgrades.find((u) => u.option === option);
	FORM_UPGRADE.set(form, upgrade?.name ?? null);
	const own = upgrade?.tags ?? [];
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

/** Has the tag with details that `where` accepts: `hasTagWhere('chaos-bag-add-curse', (t) => t.value
 *  === 2)`. A form of a customizable card has its printed tags and its upgrade's. */
export function hasTagWhere(
	type: string,
	where: (tag: TagDetail) => boolean
): (c: Card) => boolean {
	askedTags.add(type);
	return (c) => {
		const upgrade = FORM_UPGRADE.get(c);
		return (DETAILS[c.code] ?? []).some(
			(t) =>
				t.type === type &&
				(upgrade === undefined || t.upgrade === undefined || t.upgrade === upgrade) &&
				where(t)
		);
	};
}

/** Whether the tags package knows the card. */
export const isTagged = (c: Card): boolean => TAGS.has(c.code);

/** Whether any card has the tag or compound. */
export function isKnownTag(id: string): boolean {
	for (const tags of TAGS.values()) if (tags.has(id)) return true;
	return false;
}
