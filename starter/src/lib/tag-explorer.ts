import { card as cardUtil, sorter, type Card, type Product } from '@5argon/arkham-kohaku';
import { u as stringUtils } from '@5argon/arkham-string';
import type { CardTagChipArg, CardTagKind, Crumb } from '@5argon/arkham-life-ui';
import {
	compoundOf,
	holdsValue,
	isBetween,
	isCompoundTagType,
	placeOfBaseTag as definitionOf,
	tagCategories,
	type CompoundTagType,
	type BaseTag,
	type TagPrefix,
	type BaseTagType,
	type CategoryId
} from '@5argon/arkham-tags';
import { parameterValues } from '@5argon/arkham-life-ui/buildql';
import { getAllCards } from '$lib/card-data';
import * as m from '$lib/paraglide/messages.js';
import { cardByCode, cardsWith, tagRepo, tagsOn } from '$lib/tag-cards';
import { productToExploreRoute } from '$lib/utility/product';
import { rewardCards, rewardRoute } from '$lib/utility/reward';

/**
 * Build a new URL from the current location with the given search-param updates
 * applied (null/empty deletes the key). Lives here (a .ts file) because Svelte's
 * `prefer-svelte-reactivity` lint rule forbids `new URL()` inside .svelte files.
 */
export function withParams(
	current: { pathname: string; search: string; hash: string; origin: string },
	updates: Record<string, string | null>
): URL {
	const sp = new URLSearchParams(current.search);
	for (const [key, value] of Object.entries(updates)) {
		if (value === null || value === '') sp.delete(key);
		else sp.set(key, value);
	}
	const qs = sp.toString();
	return new URL(`${current.pathname}${qs ? `?${qs}` : ''}${current.hash}`, current.origin);
}

/** The argument fields of a tag (everything except `type`), e.g. { restrictedToTrait: "Tome" }. */
export function tagArguments(tag: BaseTag): Record<string, unknown> {
	const { type: _type, ...args } = tag as unknown as Record<string, unknown>;
	return args;
}

/** What a tag says about the card, to find the cards that say the same: its arguments without the upgrade
 *  that gives it, which only says where on the card it comes from. */
export function tagParameters(tag: BaseTag): Record<string, unknown> {
	const { upgrade: _upgrade, ...parameters } = tagArguments(tag);
	return parameters;
}

export function serializeWhere(where: Record<string, unknown>): string {
	return JSON.stringify(where);
}

export function parseWhere(raw: string | null): Record<string, unknown> | undefined {
	if (!raw) return undefined;
	try {
		const o = JSON.parse(raw);
		return o && typeof o === 'object' && !Array.isArray(o) ? o : undefined;
	} catch {
		return undefined;
	}
}

/** Whether a tag has these parameters. A value may be written as text (`"2"`), an empty text or null
 *  asks for a tag without the parameter, and a range (`{ from: 2 }`) a number in it. */
function tagMatchesWhere(tag: BaseTag, where: Record<string, unknown>): boolean {
	const own = tagArguments(tag);
	return Object.entries(where).every(([name, value]) => {
		if (isBetween(value)) return holdsValue(own[name], value);
		const values = parameterValues(own[name]);
		return parameterValues(value).every((v) => values.includes(v));
	});
}

/** A parameter's value as readers see it. */
export function valueName(value: string): string {
	if (value === '') return m.tag_explorer_value_none();
	return value;
}

/** One value for each parameter, every way to pick them: a skull and a tablet `token` are two. */
export const picksOf = (where: Record<string, unknown>): Record<string, unknown>[] =>
	Object.entries(where).reduce<Record<string, unknown>[]>(
		(picks, [name, asked]) =>
			picks.flatMap((pick) =>
				(isBetween(asked) ? [asked] : parameterValues(asked)).map((value) => ({
					...pick,
					[name]: value
				}))
			),
		[{}]
	);

/** The cards with the tag, with these arguments and without those. Of several values for an argument the
 *  card needs each, in one tag or in several: a fight and an evade `action` are two tags. */
export function cardsWhere(
	type: BaseTagType,
	where: Record<string, unknown> = {},
	unless?: Record<string, unknown>
): Card[] {
	const picks = picksOf(where);
	return cardsWith(type).filter((card) => {
		const tags = (tagsOn(card) as BaseTag[]).filter(
			(tag) => tag.type === type && !(unless && tagMatchesWhere(tag, unless))
		);
		return picks.every((pick) => tags.some((tag) => tagMatchesWhere(tag, pick)));
	});
}

/** `key: value · key: value` for a tag's arguments. */
export function argsLabel(args: Record<string, unknown>): string {
	return Object.entries(args)
		.map(([k, v]) => `${k}: ${formatArgValue(v)}`)
		.join(' · ');
}

/** "tag-name · key: value": a tag as one line of text, for reports. */
export function tagLabel(tag: BaseTag): string {
	const args = argsLabel(tagArguments(tag));
	return args ? `${tag.type} · ${args}` : tag.type;
}

const tagExplorerHref = '/tag';

/** The tabs of the front page, which the other pages belong to. */
export const explorerTabs = ['tags', 'cards', 'search'] as const;
export type ExplorerTab = (typeof explorerTabs)[number];

export function tabHref(tab: ExplorerTab): string {
	return tab === 'tags' ? tagExplorerHref : `${tagExplorerHref}?tab=${tab}`;
}

export function tabOf(url: { searchParams: Pick<URLSearchParams, 'get'> }): ExplorerTab {
	return explorerTabs.find((tab) => tab === url.searchParams.get('tab')) ?? 'tags';
}

/** A tag's page, optionally narrowed to the cards whose tag arguments match `where` and don't match
 *  `unless`. */
export function tagHref(
	type: string,
	where?: Record<string, unknown>,
	unless?: Record<string, unknown>
): string {
	const path = `${tagExplorerHref}/${encodeURIComponent(type)}`;
	const params = new URLSearchParams();
	if (where && Object.keys(where).length > 0) params.set('where', serializeWhere(where));
	if (unless && Object.keys(unless).length > 0) params.set('unless', serializeWhere(unless));
	const qs = params.toString();
	return qs ? `${path}?${qs}` : path;
}

export function compoundHref(type: string): string {
	return `${tagExplorerHref}/compound/${encodeURIComponent(type)}`;
}

export const countOf = (id: string): number => cardsWith(id).length;

export function categoryHref(category: CategoryId): string {
	return `${tagExplorerHref}/category/${category}`;
}

export function prefixHref(prefix: TagPrefix): string {
	return `${tagExplorerHref}/prefix/${prefix}`;
}

const tagsByPrefix = new Map(
	Object.values(tagCategories)
		.flatMap((prefixes) => Object.entries(prefixes) as [TagPrefix, object][])
		.map(
			([prefix, tags]) => [prefix, (Object.keys(tags) as BaseTagType[]).filter(countOf)] as const
		)
);

/** The tags that some card has, by what their names start with. */
export const tagsOfPrefix = (prefix: TagPrefix): BaseTagType[] => tagsByPrefix.get(prefix) ?? [];

export const isPrefix = (text: string): text is TagPrefix => tagsByPrefix.has(text as TagPrefix);

/** What a tag's name starts with. `customizable` is a whole name, so it has none. */
export function prefixOf(type: BaseTagType): TagPrefix | undefined {
	const { prefix } = definitionOf(type);
	return type === prefix ? undefined : prefix;
}

/** The categories with the prefixes in them. `alone` are tags that have no prefix. */
export const categories = (Object.keys(tagCategories) as CategoryId[]).map((id) => {
	const used = (Object.keys(tagCategories[id]) as TagPrefix[]).filter(
		(prefix) => tagsOfPrefix(prefix).length > 0
	);
	const isAlone = (prefix: TagPrefix) => tagsOfPrefix(prefix).every((type) => !prefixOf(type));
	return {
		id,
		prefixes: used.filter((prefix) => !isAlone(prefix)),
		alone: used.filter(isAlone).flatMap(tagsOfPrefix)
	};
});

/** The tags that some card has in a category, prefix by prefix. */
export function tagsOfCategory(id: CategoryId): BaseTagType[] {
	const { prefixes, alone } = categories.find((category) => category.id === id)!;
	return [...prefixes.flatMap(tagsOfPrefix), ...alone];
}

export const categoryOfPrefix = (prefix: TagPrefix): CategoryId =>
	categories.find(({ prefixes }) => prefixes.includes(prefix))!.id;

/** How many cards have any of the tags. */
const countOfAny = (tags: readonly BaseTagType[]): number =>
	new Set(tags.flatMap((type) => cardsWith(type))).size;

/** The prefix in a name like `cost-`, which is how a prefix is written beside tags. */
function prefixIn(name: string): TagPrefix | undefined {
	const prefix = name.slice(0, -1);
	return name.endsWith('-') && isPrefix(prefix) ? prefix : undefined;
}

export function kindOf(name: string): CardTagKind {
	if (prefixIn(name)) return 'prefix';
	return isCompoundTagType(name) ? 'compound' : 'base';
}

export const kindName = (name: string): string =>
	({
		base: m.tag_explorer_base_tag,
		compound: m.tag_explorer_compound_tag,
		prefix: m.tag_explorer_prefix
	})[kindOf(name)]();

/** The page of a tag, a compound tag or a prefix. */
export function hrefOf(name: string): string {
	const prefix = prefixIn(name);
	if (prefix) return prefixHref(prefix);
	return isCompoundTagType(name) ? compoundHref(name) : tagHref(name);
}

export interface TagCounts {
	/** How many cards have the tag, or any tag of the prefix. */
	cards: number;
	/** How many tags a prefix has. */
	tags?: number;
}

export function countsOfName(name: string): TagCounts {
	const prefix = prefixIn(name);
	return prefix ? countsOfTags(tagsOfPrefix(prefix)) : { cards: countOf(name) };
}

/** For a prefix, from its tags. */
export const countsOfTags = (tags: readonly BaseTagType[]): Required<TagCounts> => ({
	cards: countOfAny(tags),
	tags: tags.length
});

/** "7 tags, 114 cards", or only the cards. */
export const countsInWords = ({ cards, tags }: TagCounts): string =>
	[
		...(tags === undefined ? [] : [m.tag_explorer_tag_count({ count: tags })]),
		m.tag_explorer_card_count({ count: cards })
	].join(', ');

/** What a page loads to say where it is: in the header, and for the back button. */
function placed(tab: ExplorerTab, above: Crumb[], backName: string, kind?: string) {
	const name = tab === 'cards' ? m.tag_explorer_tab_cards() : m.tag_explorer_tab_tags();
	const trail = [{ name, href: tabHref(tab) }, ...above];
	return { place: { tab, trail, kind }, backName, backParent: trail.at(-1)! };
}

type CategoryNames = Record<CategoryId, { name: string }>;

const categoryCrumb = (id: CategoryId, categories: CategoryNames): Crumb => ({
	name: categories[id].name,
	href: categoryHref(id),
	kind: m.tag_explorer_category()
});

export const placeOfCategory = (id: CategoryId, categories: CategoryNames) =>
	placed('tags', [], categories[id].name, m.tag_explorer_category());

export const placeOfPrefix = (prefix: TagPrefix, categories: CategoryNames) =>
	placed(
		'tags',
		[categoryCrumb(categoryOfPrefix(prefix), categories)],
		`${prefix}-`,
		kindName(`${prefix}-`)
	);

export const placeOfCompound = (type: CompoundTagType, categories: CategoryNames) =>
	placed('tags', [categoryCrumb(compoundOf(type).category, categories)], type, kindName(type));

export function placeOfBaseTag(type: BaseTagType, categories: CategoryNames) {
	const prefix = prefixOf(type);
	const above = [categoryCrumb(definitionOf(type).category, categories)];
	if (prefix) {
		const kind = m.tag_explorer_prefix();
		above.push({ name: `${prefix}-`, href: prefixHref(prefix), kind });
	}
	return placed('tags', above, type, kindName(type));
}

export const placeOfPack = (pack: Pack) => placed('cards', [], pack.name);

export const placeOfCheatSheet = () => placed('tags', [], m.tag_explorer_cheat_sheet());

export function placeOfCard(card: Card) {
	const pack = packOf(card);
	return placed('cards', pack ? [{ name: pack.name, href: packHref(pack.code) }] : [], card.name);
}

export function packHref(code: string): string {
	return `${tagExplorerHref}/pack/${code}`;
}

export function cardHref(code: string): string {
	return `${tagExplorerHref}/card/${code}`;
}

export function formatArgValue(value: unknown): string {
	if (isBetween(value)) {
		const { from, to } = value;
		if (from === undefined) return m.tag_explorer_value_at_most({ to: to! });
		if (to === undefined) return m.tag_explorer_value_at_least({ from });
		return m.tag_explorer_value_between({ from, to });
	}
	return parameterValues(value).map(valueName).join(', ');
}

/**
 * A tag's arguments as {key, value} pairs for a rich tag chip. When the tag is `dynamic`
 * (the amount is computed at play time), the numeric `value` is a placeholder, so we hide
 * it and the `dynamic` flag and show a single `value: dynamic` instead (e.g. "I've had
 * worse…" gains resources equal to damage/horror cancelled, not the literal -1).
 */
export function tagArgPairs(tag: BaseTag): CardTagChipArg[] {
	const args = tagArguments(tag);
	const dynamic = args.dynamic === true;
	const pairs = Object.entries(args)
		.filter(([key]) => !(dynamic && (key === 'value' || key === 'dynamic')))
		.map(([key, v]) => ({ key, value: formatArgValue(v) }));
	if (dynamic) pairs.push({ key: 'value', value: 'dynamic' });
	return pairs;
}

/** A compound member's conditions as {key, value} pairs for a rich tag chip: the arguments it needs, and
 *  those that leave it out. */
interface MemberConditions {
	where?: Record<string, unknown>;
	unless?: Record<string, unknown>;
	/** Counts only on a card that also has one of these. */
	onlyWith?: readonly string[];
}

/** A member's parameters as chip badges. Its `onlyWith` is a bundle of tags, never a badge. */
export function memberArgPairs({ where = {}, unless = {} }: MemberConditions): CardTagChipArg[] {
	return [
		...Object.entries(where).map(([key, v]) => ({ key, value: formatArgValue(v) })),
		...Object.entries(unless).map(([key, v]) => ({ key, value: `≠ ${formatArgValue(v)}` }))
	];
}

/** The cards a compound member counts: its tag with these parameters, and one of `onlyWith` beside it. */
export function memberCards(
	type: BaseTagType,
	{ where, unless, onlyWith }: MemberConditions
): Card[] {
	const cards = cardsWhere(type, where, unless);
	return onlyWith
		? cards.filter((card) => tagsOn(card).some((tag) => onlyWith.includes(tag.type)))
		: cards;
}

export interface Pack {
	code: string;
	name: string;
	cards: Card[];
	/** Left out for the Reward cards, which come from many products. */
	product?: Product;
}

let allPacks: Pack[] | null = null;

/**
 * Every product with a tagged card, and the Reward cards as one more pack. A product that only has Reward
 * cards, like a campaign, isn't a pack of its own.
 */
export function packs(): Pack[] {
	allPacks ??= [
		...[...new Set(tagRepo.cards.map(({ code }) => cardByCode(code)?.product))]
			.filter((product) => product !== undefined)
			.map((product) => ({
				product,
				code: productToExploreRoute(product),
				name: stringUtils.productName(product),
				cards: packCards(product)
			}))
			.filter(({ cards }) => cards.some((card) => !card.reward)),
		{ code: rewardRoute, name: m.common_reward_cards(), cards: rewardCards(getAllCards()) }
	];
	return allPacks;
}

export const packByCode = (code: string): Pack | undefined =>
	packs().find((pack) => pack.code === code);

/** The pack a card is shown in. A Reward card of a product with a pack is in that one. */
export function packOf(card: Card): Pack | undefined {
	const own = packs().find(({ product }) => product === card.product);
	return own ?? (card.reward ? packByCode(rewardRoute) : undefined);
}

/**
 * The player cards of a pack in printed order, untagged ones too so gaps in coverage show. The back of a
 * card that ArkhamDB lists on its own isn't one more card.
 */
function packCards(product: Product): Card[] {
	return getAllCards()
		.filter((c) => cardUtil.playerCardsNonCampaignFilter(c) && c.product === product && !c.hidden)
		.sort((a, b) => sorter('position', a, b));
}
