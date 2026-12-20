import { card as cardUtil, sorter, type Card, type Product } from '@5argon/arkham-kohaku';
import { u as stringUtils } from '@5argon/arkham-string';
import type { CardItem, CardTagChipArg } from '@5argon/arkham-life-ui';
import {
	createRepository,
	hydrate,
	isCompoundTagType,
	type CompoundTagType,
	type HydratedCard,
	type Tag,
	type TagType,
	type TopicId
} from '@5argon/arkham-tags';
import rawCards from '@5argon/arkham-tags/cards.json';
import { getAllCards } from '$lib/card-data';
import { productToExploreRoute } from '$lib/utility/product';

/** The single tag data source: the public `cards.json`, hydrated into one queryable repository. */
export const tagRepo = createRepository(hydrate(rawCards));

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

export const tagBrowserHref = '/tool/tag-browser';

/** A tag's page, optionally narrowed to the cards whose tag arguments match `where` and don't match
 *  `unless`. */
export function tagHref(
	type: string,
	where?: Record<string, unknown>,
	unless?: Record<string, unknown>
): string {
	const path = `${tagBrowserHref}/tag/${encodeURIComponent(type)}`;
	const params = new URLSearchParams();
	if (where && Object.keys(where).length > 0) params.set('where', serializeWhere(where));
	if (unless && Object.keys(unless).length > 0) params.set('unless', serializeWhere(unless));
	const qs = params.toString();
	return qs ? `${path}?${qs}` : path;
}

export function compoundHref(type: string): string {
	return `${tagBrowserHref}/compound/${encodeURIComponent(type)}`;
}

export const hrefOf = (id: string): string =>
	isCompoundTagType(id) ? compoundHref(id) : tagHref(id);

export const countOf = (id: string): number =>
	isCompoundTagType(id)
		? tagRepo.compoundTagCount(id as CompoundTagType)
		: tagRepo.tagTypeCount(id as TagType);

/** A topic's page, at one of its groups or its compounds. */
export function topicHref(topic: TopicId, at?: string): string {
	return `${tagBrowserHref}/topic/${topic}${at ? `#${at}` : ''}`;
}

export function packHref(code: string): string {
	return `${tagBrowserHref}/pack/${code}`;
}

export function cardHref(code: string): string {
	return `${tagBrowserHref}/card/${code}`;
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

let cardMapCache: Map<string, Card> | null = null;

function getCardMap(): Map<string, Card> {
	if (!cardMapCache) {
		cardMapCache = new Map(getAllCards().map((c) => [c.code, c]));
	}
	return cardMapCache;
}

export function cardByCode(code: string): Card | undefined {
	return getCardMap().get(code);
}

/**
 * Join tagged-card codes to resolved kohaku Card objects for the card display
 * components. Tagged codes that don't resolve (alternates/promos) are dropped.
 */
export function toCardItems(tagged: HydratedCard[]): CardItem[] {
	const map = getCardMap();
	return tagged
		.map((t) => map.get(t.code))
		.filter((c): c is Card => c !== undefined)
		.map((card) => ({ card, quantity: 1 }));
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
	const map = getCardMap();
	const counts = new Map<Product, number>();
	for (const t of tagRepo.cards) {
		const c = map.get(t.code);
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

export function cardsToItems(cards: Card[]): CardItem[] {
	return cards.map((card) => ({ card, quantity: card.quantity }));
}
