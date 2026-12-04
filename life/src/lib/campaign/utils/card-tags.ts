/** What cards do, from the tags package: `$lib/data/card-tags.json` is its compiled JSON, copied here by
 *  `yarn release` in `tags`, and `card-tag-details.json` the same tags with their details (how much,
 *  which skill). An id is a tag, or a compound of them when it starts with `c-`. Lists of cards ask these
 *  ids, never the card text. A card has the tags of the cards bonded to it too. */
import type { Card } from '@5argon/arkham-kohaku';
import { queried, type CardFilter } from './card-query';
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

/** Tags in a query, as written: `ct == "c-draw"`, `ct ?? ["c-draw", "c-seal"]`, or the cards with none of
 *  them. */
function tagQuery(values: string[], none = false): string {
	if (values.length === 1) return `ct ${none ? '!==' : '=='} ${JSON.stringify(values[0])}`;
	return `ct ${none ? '!??' : '??'} [${values.map((v) => JSON.stringify(v)).join(', ')}]`;
}

/** The cards bonded to a card, which a deck holds with it: what Evanescent Ascension does, Miracle Wish
 *  brings. A bonded card can't be in a deck, so its tags count on the card that brings it. */
const bondedCodes = (c: Card): readonly string[] => c.bondedCardsCardCodes ?? [];

const hasAny = (ids: string[]) => (c: Card) => {
	const tags = FORM_TAGS.get(c) ?? TAGS.get(c.code) ?? NO_TAGS;
	return (
		ids.some((id) => tags.has(id)) ||
		bondedCodes(c).some((code) => ids.some((id) => TAGS.get(code)?.has(id)))
	);
};

/** Has any of these tags or compounds. A customizable card has what any of its upgrades gives, one of its
 *  forms only what that form has (`cardForms`). Says itself with `card_tag`, `ct ?? ["c-draw"]`. */
export function hasTag(...ids: string[]): CardFilter {
	for (const id of ids) askedTags.add(id);
	return queried(hasAny(ids), tagQuery(ids));
}

/** Has none of these tags or compounds. */
export function lacksTag(...ids: string[]): CardFilter {
	for (const id of ids) askedTags.add(id);
	const has = hasAny(ids);
	return queried((c) => !has(c), tagQuery(ids, true));
}

type DetailValue = string | number | boolean;

/** The details a tag must have, each a value, `{ not: value }` for any other, or `{ atLeast: n }`. */
export type WantedDetails = Record<
	string,
	DetailValue | { not: DetailValue } | { atLeast: number }
>;

/** Whether a tag has the details. */
function hasDetails(t: TagDetail, details: WantedDetails): boolean {
	return Object.entries(details).every(([key, v]) => {
		const own = t[key];
		if (typeof v !== 'object') return String(own ?? '') === String(v);
		if ('not' in v) return String(own ?? '') !== String(v.not);
		return typeof own === 'number' && own >= v.atLeast;
	});
}

/** The details in braces: `value:2`, `source:!card`, `value:>=2`. */
function detailsQuery(details: WantedDetails): string {
	return Object.entries(details)
		.map(([key, v]) =>
			typeof v !== 'object'
				? `${key}:${v}`
				: 'not' in v
					? `${key}:!${v.not}`
					: `${key}:>=${v.atLeast}`
		)
		.join(',');
}

/** Whether a card has one of these tags with one of the sets of details, and the tags in a query. */
function tagsWhere(types: string | string[], alternatives: WantedDetails[]) {
	const ids = typeof types === 'string' ? [types] : types;
	for (const id of ids) askedTags.add(id);
	return {
		has: (c: Card) => {
			const upgrade = FORM_UPGRADE.get(c);
			const meets = (t: TagDetail) =>
				ids.includes(t.type) && alternatives.some((details) => hasDetails(t, details));
			return (
				(DETAILS[c.code] ?? []).some(
					(t) =>
						meets(t) && (upgrade === undefined || t.upgrade === undefined || t.upgrade === upgrade)
				) || bondedCodes(c).some((code) => (DETAILS[code] ?? []).some(meets))
			);
		},
		values: ids.flatMap((id) => alternatives.map((d) => `${id}{${detailsQuery(d)}}`))
	};
}

/** Has one of these tags with the details, or with any of the other sets of details given:
 *  `hasTagWhere('chaos-bag-add-curse', { value: 2 })`. A form of a customizable card has its printed
 *  tags and its upgrade's. Says itself with the details in braces, `ct == "chaos-bag-add-curse{value:2}"`. */
export function hasTagWhere(
	types: string | string[],
	...alternatives: [WantedDetails, ...WantedDetails[]]
): CardFilter {
	const { has, values } = tagsWhere(types, alternatives);
	return queried(has, tagQuery(values));
}

/** Has none of these tags with the details: `lacksTagWhere('uses-replenish', { conditional: false })`,
 *  `ct !== "uses-replenish{conditional:false}"`. */
export function lacksTagWhere(
	types: string | string[],
	...alternatives: [WantedDetails, ...WantedDetails[]]
): CardFilter {
	const { has, values } = tagsWhere(types, alternatives);
	return queried((c) => !has(c), tagQuery(values, true));
}

/** Whether the tags package knows the card. */
export const isTagged = (c: Card): boolean => TAGS.has(c.code);

/** Whether any card has the tag or compound. */
export function isKnownTag(id: string): boolean {
	for (const tags of TAGS.values()) if (tags.has(id)) return true;
	return false;
}
