import { card as cardUtil, sorter, type Card, type Product } from '@5argon/arkham-kohaku';
import { u as stringUtils } from '@5argon/arkham-string';
import type { CardTagChipArg, CardTagKind, Crumb } from '@5argon/arkham-life-ui';
import {
	compoundOf,
	isCompoundTagType,
	placeOfTag,
	tagTopics,
	type CompoundTagType,
	type Tag,
	type TagGroupId,
	type TagType,
	type TopicId
} from '@5argon/arkham-tags';
import { getAllCards } from '$lib/card-data';
import * as m from '$lib/paraglide/messages.js';
import { cardByCode, cardsWith, tagRepo, tagsOn } from '$lib/tag-cards';
import { productToExploreRoute } from '$lib/utility/product';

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
export function tagArguments(tag: Tag): Record<string, unknown> {
	const { type: _type, ...args } = tag as unknown as Record<string, unknown>;
	return args;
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

/** Structural equality of two argument values (nested arg objects compare key by key). */
function sameValue(a: unknown, b: unknown): boolean {
	if (a === b) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
	const ra = a as Record<string, unknown>;
	const rb = b as Record<string, unknown>;
	const keys = Object.keys(ra);
	return keys.length === Object.keys(rb).length && keys.every((k) => sameValue(ra[k], rb[k]));
}

/** Whether a tag's arguments satisfy a partial `where` (every where key equals). */
export function tagMatchesWhere(tag: Tag, where: Record<string, unknown>): boolean {
	const args = tagArguments(tag);
	return Object.entries(where).every(([k, v]) => sameValue(args[k], v));
}

/** The cards with the tag, with these arguments and without those. */
export const cardsWhere = (
	type: TagType,
	where?: Record<string, unknown>,
	unless?: Record<string, unknown>
): Card[] =>
	cardsWith(type).filter((card) =>
		(tagsOn(card) as Tag[]).some(
			(tag) =>
				tag.type === type &&
				(!where || tagMatchesWhere(tag, where)) &&
				!(unless && tagMatchesWhere(tag, unless))
		)
	);

/** `key: value · key: value` for a tag's arguments. */
export function argsLabel(args: Record<string, unknown>): string {
	return Object.entries(args)
		.map(([k, v]) => `${k}: ${formatArgValue(v)}`)
		.join(' · ');
}

/** "tag-name · key: value": a tag as one line of text, for reports. */
export function tagLabel(tag: Tag): string {
	const args = argsLabel(tagArguments(tag));
	return args ? `${tag.type} · ${args}` : tag.type;
}

const tagExplorerHref = '/tool/tag-explorer';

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
	const path = `${tagExplorerHref}/tag/${encodeURIComponent(type)}`;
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

/** What the tags package calls a topic is a category to a reader, and its groups are prefixes. */
export function categoryHref(category: TopicId): string {
	return `${tagExplorerHref}/category/${category}`;
}

export function prefixHref(prefix: TagGroupId): string {
	return `${tagExplorerHref}/prefix/${prefix}`;
}

const tagsByPrefix = new Map(
	Object.values(tagTopics)
		.flatMap((groups) => Object.entries(groups) as [TagGroupId, object][])
		.map(([prefix, tags]) => [prefix, (Object.keys(tags) as TagType[]).filter(countOf)] as const)
);

/** The tags that some card has, by what their names start with. */
export const tagsOfPrefix = (prefix: TagGroupId): TagType[] => tagsByPrefix.get(prefix) ?? [];

export const isPrefix = (text: string): text is TagGroupId => tagsByPrefix.has(text as TagGroupId);

/** What a tag's name starts with. `customizable` is a whole name, so it has none. */
export function prefixOf(type: TagType): TagGroupId | undefined {
	const { group } = placeOfTag(type);
	return type === group ? undefined : group;
}

/** The categories with the prefixes in them. `alone` are tags that have no prefix. */
export const categories = (Object.keys(tagTopics) as TopicId[]).map((id) => {
	const groups = (Object.keys(tagTopics[id]) as TagGroupId[]).filter(
		(group) => tagsOfPrefix(group).length > 0
	);
	const isAlone = (group: TagGroupId) => tagsOfPrefix(group).every((type) => !prefixOf(type));
	return {
		id,
		prefixes: groups.filter((group) => !isAlone(group)),
		alone: groups.filter(isAlone).flatMap(tagsOfPrefix)
	};
});

export const categoryOfPrefix = (prefix: TagGroupId): TopicId =>
	categories.find(({ prefixes }) => prefixes.includes(prefix))!.id;

/** How many cards have any of the prefix's tags. */
export const countOfPrefix = (prefix: TagGroupId): number =>
	new Set(tagsOfPrefix(prefix).flatMap((type) => cardsWith(type))).size;

/** The prefix in a name like `cost-`, which is how a prefix is written beside tags. */
function prefixIn(name: string): TagGroupId | undefined {
	const prefix = name.slice(0, -1);
	return name.endsWith('-') && isPrefix(prefix) ? prefix : undefined;
}

export function kindOf(name: string): CardTagKind {
	if (prefixIn(name)) return 'prefix';
	return isCompoundTagType(name) ? 'compound' : 'base';
}

export const kindName = (name: string): string =>
	({
		base: m.tool_tag_explorer_base_tag,
		compound: m.tool_tag_explorer_compound_tag,
		prefix: m.tool_tag_explorer_prefix
	})[kindOf(name)]();

/** The page of a tag, a compound tag or a prefix. */
export function hrefOf(name: string): string {
	const prefix = prefixIn(name);
	if (prefix) return prefixHref(prefix);
	return isCompoundTagType(name) ? compoundHref(name) : tagHref(name);
}

/** How many cards have the tag, or a tag with the prefix. */
export function countOfName(name: string): number {
	const prefix = prefixIn(name);
	return prefix ? countOfPrefix(prefix) : countOf(name);
}

/** What a page loads to say where it is: in the header, and for the back button. */
function placed(tab: ExplorerTab, above: Crumb[], backName: string, kind?: string) {
	const name = tab === 'cards' ? m.tool_tag_explorer_tab_cards() : m.tool_tag_explorer_tab_tags();
	const trail = [{ name, href: tabHref(tab) }, ...above];
	return { place: { tab, trail, kind }, backName, backParent: trail.at(-1)! };
}

type CategoryNames = Record<TopicId, { name: string }>;

const categoryCrumb = (id: TopicId, categories: CategoryNames): Crumb => ({
	name: categories[id].name,
	href: categoryHref(id),
	kind: m.tool_tag_explorer_category()
});

export const placeOfCategory = (id: TopicId, categories: CategoryNames) =>
	placed('tags', [], categories[id].name, m.tool_tag_explorer_category());

export const placeOfPrefix = (prefix: TagGroupId, categories: CategoryNames) =>
	placed(
		'tags',
		[categoryCrumb(categoryOfPrefix(prefix), categories)],
		`${prefix}-`,
		kindName(`${prefix}-`)
	);

export const placeOfCompound = (type: CompoundTagType, categories: CategoryNames) =>
	placed('tags', [categoryCrumb(compoundOf(type).topic, categories)], type, kindName(type));

export function placeOfBaseTag(type: TagType, categories: CategoryNames) {
	const prefix = prefixOf(type);
	const above = [categoryCrumb(placeOfTag(type).topic, categories)];
	if (prefix) {
		const kind = m.tool_tag_explorer_prefix();
		above.push({ name: `${prefix}-`, href: prefixHref(prefix), kind });
	}
	return placed('tags', above, type, kindName(type));
}

export const placeOfPack = (pack: PackInfo) => placed('cards', [], pack.name);

export function placeOfCard(card: Card) {
	const pack = taggedPacks().find(({ product }) => product === card.product);
	return placed('cards', pack ? [{ name: pack.name, href: packHref(pack.code) }] : [], card.name);
}

export function packHref(code: string): string {
	return `${tagExplorerHref}/pack/${code}`;
}

export function cardHref(code: string): string {
	return `${tagExplorerHref}/card/${code}`;
}

export function formatArgValue(v: unknown): string {
	if (Array.isArray(v)) return v.join(', ');
	if (v !== null && typeof v === 'object') {
		const o = v as Record<string, unknown>;
		if ('type' in o && 'cards' in o) return `${o.type} ${o.cards}`;
		return Object.entries(o)
			.map(([k, x]) => `${k} ${x}`)
			.join(' ');
	}
	return String(v);
}

/**
 * A tag's arguments as {key, value} pairs for a rich tag chip. When the tag is `dynamic`
 * (the amount is computed at play time), the numeric `value` is a placeholder, so we hide
 * it and the `dynamic` flag and show a single `value: dynamic` instead (e.g. "I've had
 * worse…" gains resources equal to damage/horror cancelled, not the literal -1).
 */
export function tagArgPairs(tag: Tag): CardTagChipArg[] {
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
export function memberArgPairs({
	where = {},
	unless = {}
}: {
	where?: Record<string, unknown>;
	unless?: Record<string, unknown>;
}): CardTagChipArg[] {
	return [
		...Object.entries(where).map(([key, v]) => ({ key, value: formatArgValue(v) })),
		...Object.entries(unless).map(([key, v]) => ({ key, value: `≠ ${formatArgValue(v)}` }))
	];
}

export interface PackInfo {
	product: Product;
	code: string;
	name: string;
	/** How many of this pack's cards carry tags. */
	count: number;
}

/**
 * Every pack with a tagged card, by name.
 */
export function taggedPacks(): PackInfo[] {
	const counts = new Map<Product, number>();
	for (const t of tagRepo.cards) {
		const c = cardByCode(t.code);
		if (!c) continue;
		counts.set(c.product, (counts.get(c.product) ?? 0) + 1);
	}
	return Array.from(counts.entries())
		.map(([product, count]) => ({
			product,
			code: productToExploreRoute(product),
			name: stringUtils.productName(product),
			count
		}))
		.sort((a, b) => a.name.localeCompare(b.name));
}

export function packByCode(code: string | null | undefined): PackInfo | undefined {
	if (!code) return undefined;
	return taggedPacks().find((p) => p.code === code);
}

/**
 * The player cards of a pack in printed order, untagged ones too so gaps in coverage show.
 */
export function packCards(product: Product): Card[] {
	return getAllCards()
		.filter((c) => cardUtil.playerCardsNonCampaignFilter(c) && c.product === product)
		.sort((a, b) => sorter('position', a, b));
}
