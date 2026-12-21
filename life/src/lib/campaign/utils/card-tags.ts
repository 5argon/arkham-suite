/** What cards do, from the tags package: `$lib/data/card-tags.json` is its compiled JSON, copied here by
 *  `yarn release` in `tags`, and `card-tag-parameters.json` the same tags with their parameters (how much,
 *  which skill). An id is a tag, or a compound of them when it starts with `c-`. Lists of cards ask these
 *  ids, never the card text. A card has the tags of the cards bonded to it too. */
import type { Card } from '@5argon/arkham-kohaku';
import { parameterValues } from '@5argon/arkham-life-ui/buildql';
import { queried, type CardFilter } from './card-query';
import { cardByCode } from '$lib/card-data';
import cardTags from '$lib/data/card-tags.json';
import cardTagParameters from '$lib/data/card-tag-parameters.json';
import cardTagTabooParameters from '$lib/data/card-tag-taboo-parameters.json';

/** An upgrade of a customizable card, with the ids the printed card lacks. */
interface UpgradeTags {
	/** Index among the card's customization options. */
	option: number;
	name: string;
	tags: string[];
}

/** A tag of a card with its parameters: `{ type: "chaos-bag-add-curse", value: 2 }`. */
export interface TagWithParameters {
	type: string;
	/** The upgrade of a customizable card that gives it. */
	upgrade?: string;
	[parameter: string]: unknown;
}

const PARAMETERS = cardTagParameters as unknown as Record<string, TagWithParameters[]>;
/** The parameters of the cards the latest taboo list rewrites, under it. */
const TABOO_PARAMETERS = cardTagTabooParameters as unknown as Record<string, TagWithParameters[]>;

const { cards, upgrades, taboo } = cardTags as {
	/** A customizable card has the ids of all its upgrades here. */
	cards: Record<string, string[]>;
	upgrades: Record<string, UpgradeTags[]>;
	/** The cards whose tags the latest taboo list changes: all their ids under it, the whole box. */
	taboo?: Record<string, { tags: string[] }>;
};

const TABOO_TAGS = new Map<string, ReadonlySet<string>>(
	Object.entries(taboo ?? {}).map(([code, box]) => [code, new Set(box.tags)])
);

/** Whether the latest taboo list changes the card's tags. */
export const hasTabooBox = (code: string): boolean => TABOO_TAGS.has(code);

/** The taboo forms: a card as the latest taboo list rewrites it. */
const TABOO_FORMS = new WeakSet<Card>();

/** Whether the form is a card as the latest taboo list rewrites it. */
export const isTabooForm = (form: Card): boolean => TABOO_FORMS.has(form);

/** Gives a copy of a card the tags it has under the latest taboo list, its whole box; a card whose text
 *  the list leaves alone keeps its printed ones. */
export function tabooTags(form: Card): void {
	const box = TABOO_TAGS.get(form.code);
	if (box) FORM_TAGS.set(form, box);
	FORM_UPGRADE.set(form, null);
	TABOO_FORMS.add(form);
}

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

/** All of a bonded card's tags count on the card that brings it but `keyword-bonded`, as the tags package
 *  rules (`passesToPartner`): the card that brings it is not bonded itself. */
const passesToPartner = (id: string): boolean => id !== 'keyword-bonded';

const hasAny = (ids: string[]) => (c: Card) => {
	const tags = FORM_TAGS.get(c) ?? TAGS.get(c.code) ?? NO_TAGS;
	return (
		ids.some((id) => tags.has(id)) ||
		bondedCodes(c).some((code) => ids.some((id) => passesToPartner(id) && TAGS.get(code)?.has(id)))
	);
};

/** Has any of these tags or compounds. A customizable card has what any of its upgrades gives, one of its
 *  forms only what that form has (`cardForms`). Says itself with `card_tag`, `ct ?? ["c-draw"]`. */
export function hasTag(...ids: string[]): CardFilter {
	for (const id of ids) askedTags.add(id);
	return queried(hasAny(ids), tagQuery(ids));
}

/** Has any of these tags or compounds, its own or a bonded card's that `scope` takes too: an asset list
 *  takes a bonded asset's, not a bonded event's (Ravenous Myconid's Uncanny Growth). */
export function hasTagIn(scope: (c: Card) => boolean, ...ids: string[]): CardFilter {
	for (const id of ids) askedTags.add(id);
	const own = (c: Card) => {
		const tags = FORM_TAGS.get(c) ?? TAGS.get(c.code) ?? NO_TAGS;
		return ids.some((id) => tags.has(id));
	};
	return queried(
		(c) =>
			own(c) ||
			bondedCodes(c).some((code) => {
				const bonded = cardByCode(code);
				return (
					!!bonded &&
					scope(bonded) &&
					ids.some((id) => passesToPartner(id) && TAGS.get(code)?.has(id))
				);
			}),
		tagQuery(ids)
	);
}

/** Has none of these tags or compounds. */
export function lacksTag(...ids: string[]): CardFilter {
	for (const id of ids) askedTags.add(id);
	const has = hasAny(ids);
	return queried((c) => !has(c), tagQuery(ids, true));
}

type ParameterValue = string | number | boolean;

/** The parameters a tag must have, each a value, `{ not: value }` for any other, or `{ atLeast: n }`. */
export type WantedParameters = Record<
	string,
	ParameterValue | { not: ParameterValue } | { atLeast: number }
>;

/** Whether a tag has the parameters. One that holds several words has each of them. */
function hasParameters(t: TagWithParameters, parameters: WantedParameters): boolean {
	return Object.entries(parameters).every(([key, v]) => {
		const own = parameterValues(t[key]);
		if (typeof v !== 'object') return own.includes(String(v));
		if ('not' in v) return !own.includes(String(v.not));
		return own.some((value) => value !== '' && Number(value) >= v.atLeast);
	});
}

/** The parameters in braces: `value:2`, `source:!card`, `value:>=2`. */
function parametersQuery(parameters: WantedParameters): string {
	return Object.entries(parameters)
		.map(([key, v]) =>
			typeof v !== 'object'
				? `${key}:${v}`
				: 'not' in v
					? `${key}:!${v.not}`
					: `${key}:>=${v.atLeast}`
		)
		.join(',');
}

/** Whether a card has one of these tags with one of the sets of parameters, and the tags in a query. */
function tagsWhere(types: string | string[], alternatives: WantedParameters[]) {
	const ids = typeof types === 'string' ? [types] : types;
	for (const id of ids) askedTags.add(id);
	return {
		has: (c: Card) => {
			const upgrade = FORM_UPGRADE.get(c);
			const meets = (t: TagWithParameters) =>
				ids.includes(t.type) && alternatives.some((parameters) => hasParameters(t, parameters));
			return (
				(
					(TABOO_FORMS.has(c) && TABOO_PARAMETERS[c.code] ? TABOO_PARAMETERS : PARAMETERS)[
						c.code
					] ?? []
				).some(
					(t) =>
						meets(t) && (upgrade === undefined || t.upgrade === undefined || t.upgrade === upgrade)
				) ||
				bondedCodes(c).some((code) =>
					(PARAMETERS[code] ?? []).some((t) => passesToPartner(t.type) && meets(t))
				)
			);
		},
		values: ids.flatMap((id) => alternatives.map((d) => `${id}{${parametersQuery(d)}}`))
	};
}

/** Has one of these tags with the parameters, or with any of the other sets of parameters given:
 *  `hasTagWhere('chaos-bag-add-curse', { value: 2 })`. A form of a customizable card has its printed
 *  tags and its upgrade's. Says itself with the parameters in braces, `ct == "chaos-bag-add-curse{value:2}"`. */
export function hasTagWhere(
	types: string | string[],
	...alternatives: [WantedParameters, ...WantedParameters[]]
): CardFilter {
	const { has, values } = tagsWhere(types, alternatives);
	return queried(has, tagQuery(values));
}

/** Has none of these tags with the parameters: `lacksTagWhere('uses-replenish', { conditional: false })`,
 *  `ct !== "uses-replenish{conditional:false}"`. */
export function lacksTagWhere(
	types: string | string[],
	...alternatives: [WantedParameters, ...WantedParameters[]]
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
