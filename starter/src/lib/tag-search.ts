import {
	card as cardUtil,
	CardType,
	Product,
	type Card,
	type CustomizationOption
} from '@5argon/arkham-kohaku';
import type { CardTagChipArg } from '@5argon/arkham-life-ui';
import {
	COMPOUND_PREFIX,
	compoundTagName,
	tagName,
	type CompoundTagType,
	type TagType
} from '@5argon/arkham-tags';
import {
	cardFields,
	compileBuildQl,
	fieldName,
	readDetail,
	tokenizeBuildQl,
	type BuildQlError,
	type BuildQlTag,
	type BuildQlToken
} from '@5argon/arkham-life-ui/buildql';
import { getAllCards } from '$lib/card-data';
import { cardByCode, tagBrowserHref, tagRepo } from '$lib/tag-browser';

/**
 * The Tag Browser's search: a BuildQL query, the language of arkham.build, that can also ask the tags
 * with `card_tag` (`ct`). arkham.build doesn't know that field, so a query with it is run here.
 */

/** The search page with a query. */
export function tagSearchHref(query = ''): string {
	const path = `${tagBrowserHref}/search`;
	return query ? `${path}?${new URLSearchParams({ q: query })}` : path;
}

const isScalar = ([, v]: [string, unknown]): boolean =>
	typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean';

/** A tag as a `card_tag` value: its id, the details it asks in braces, and those it must not have
 *  (`on:!fail`). */
export function cardTagValue(
	type: string,
	details: Record<string, unknown> = {},
	unless: Record<string, unknown> = {}
): string {
	const asked = [
		...Object.entries(details)
			.filter(isScalar)
			.map(([k, v]) => `${k}:${v}`),
		...Object.entries(unless)
			.filter(isScalar)
			.map(([k, v]) => `${k}:!${v}`)
	];
	return asked.length ? `${type}{${asked.join(',')}}` : type;
}

/** A `card_tag` value read for a chip: the tag's id and name, and the details it asks, with `≠`, `≥`
 *  and the like on those not asked to be equal. */
export function readCardTag(value: string): {
	id: string;
	name: string;
	compound: boolean;
	details: CardTagChipArg[];
} {
	const [, id = '', inBraces = ''] = /^([^{]*)(?:\{(.*)\})?$/.exec(value.trim()) ?? [];
	const compound = id.startsWith(COMPOUND_PREFIX);
	const signs = { '=': '', '!': '≠ ', '>=': '≥ ', '<=': '≤ ', '>': '> ', '<': '< ' };
	const details = inBraces
		.split(',')
		.map(readDetail)
		.filter((d) => d.key)
		.map((d) => ({ key: d.key, value: `${signs[d.comparison]}${d.value}` }));
	return {
		id,
		name: compound ? compoundTagName(id as CompoundTagType) : tagName(id as TagType),
		compound,
		details
	};
}

const tagsByCode = new Map<string, BuildQlTag[]>(
	tagRepo.cards.map((h) => [
		h.code,
		[...(h.tags as unknown as BuildQlTag[]), ...h.compoundTags.map((type) => ({ type }))]
	])
);

/** The card text from the tags, which the bundled card data leaves out. Deckbuilding reads it for
 *  "Uses (X charges)". */
const textByCode = new Map(tagRepo.cards.map((h) => [h.code, h.text]));

/** A customizable card's level is at most this, however many boxes. */
const MAX_LEVEL = 5;

/** The card with what a customization option adds to it. */
const withOption = (card: Card, { traits, tags }: CustomizationOption): Card => ({
	...card,
	traits: traits ? [...new Set([...(card.traits ?? []), ...traits])] : card.traits,
	tags: tags ? [...new Set([...(card.tags ?? []), ...tags])] : card.tags
});

/** A card as a deck may hold it. A customizable card is printed or has an upgrade that adds traits or
 *  tags, at each level its boxes allow, the way arkham.life judges what an investigator can take. */
function deckForms(card: Card): Card[] {
	const options = card.customizationOptions;
	if (!options) return [card];
	const builds = [
		{ card, boxes: 0 },
		...options
			.filter((o) => o.traits || o.tags)
			.map((o) => ({ card: withOption(card, o), boxes: o.xp }))
	];
	return builds.flatMap((build) => {
		const min = Math.ceil(build.boxes / 2);
		return Array.from({ length: Math.max(0, MAX_LEVEL - min + 1) }, (_, i) => ({
			...build.card,
			customizationOptions: undefined,
			xp: min + i
		}));
	});
}

const fields = cardFields({
	// A card has the tags of the cards bonded to it too: Miracle Wish brings Evanescent Ascension.
	tags: (c) =>
		[c.code, ...(c.bondedCardsCardCodes ?? [])].flatMap((code) => tagsByCode.get(code) ?? []),
	access: (c, code) => {
		const investigator = cardByCode(code);
		if (investigator?.cardType !== CardType.Investigator) return false;
		const card = { ...c, text: textByCode.get(c.code) ?? c.text };
		return deckForms(card).some((form) => cardUtil.canUseWithMetaExpansion(investigator, {}, form));
	}
});

/** Printings in the order the searched one is picked from. */
const PRINTING_RANK: Partial<Record<Product, number>> = {
	[Product.RevisedCoreSet]: 0,
	[Product.CoreSet]: 2
};
const printingRank = (c: Card): number => PRINTING_RANK[c.product] ?? 1;

/** The first printing at the end of a card's chain of duplicates, the card all its reprints are. A
 *  significant modified reprint (the 2026 Core Set's Machete) is a card of its own. */
export function printingIdentity(code: string): string {
	let at = cardByCode(code);
	if (!at) return code;
	const seen = new Set([at.code]);
	while (
		at.duplicateOf &&
		!seen.has(at.duplicateOf) &&
		!cardUtil.isSignificantModifiedReprint(at)
	) {
		const next = cardByCode(at.duplicateOf);
		if (!next) return at.duplicateOf;
		seen.add(next.code);
		at = next;
	}
	return at.code;
}

let searched: Card[] | null = null;

/** The cards a search looks through: the player cards outside campaigns, each once, as the printing
 *  arkham.life counts them under (the Revised Core Set's, else the lowest code outside the Core Set). */
export function searchedCards(): Card[] {
	if (searched) return searched;
	const printings = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		if (!cardUtil.playerCardsNonCampaignFilter(c)) continue;
		const identity = printingIdentity(c.code);
		printings.set(identity, [...(printings.get(identity) ?? []), c]);
	}
	searched = [...printings.values()].map(
		(cards) =>
			[...cards].sort(
				(a, b) => printingRank(a) - printingRank(b) || a.code.localeCompare(b.code)
			)[0]
	);
	return searched;
}

/** The cards the query finds, or what is wrong with it. */
export function searchCards(query: string): { cards: Card[] } | { error: BuildQlError } {
	const compiled = compileBuildQl(query, fields);
	if ('error' in compiled) return compiled;
	return { cards: searchedCards().filter(compiled.test) };
}

/** A tag a query asks, as written (`chaos-bag-add-curse{value:2}`), and whether it wants the cards
 *  without it. */
export interface AskedTag {
	value: string;
	without: boolean;
}

/** A `card_tag` comparison in a query, by token index. */
interface TagComparison {
	start: number;
	end: number;
	/** The quoted values. */
	values: number[];
	negated: boolean;
}

const unquote = (text: string): string => text.slice(1, -1).replace(/\\(.)/g, '$1');

/** The token after `i` that isn't a space, by index, or -1. */
function nextAt(tokens: BuildQlToken[], i: number): number {
	for (let j = i + 1; j < tokens.length; j++) if (tokens[j].kind !== 'space') return j;
	return -1;
}

/** The token before `i` that isn't a space, by index, or -1. */
function previousAt(tokens: BuildQlToken[], i: number): number {
	for (let j = i - 1; j >= 0; j--) if (tokens[j].kind !== 'space') return j;
	return -1;
}

function tagComparisons(tokens: BuildQlToken[]): TagComparison[] {
	const found: TagComparison[] = [];
	tokens.forEach((token, start) => {
		if (token.kind !== 'field' || fieldName(token.text) !== 'card_tag') return;
		const op = nextAt(tokens, start);
		if (op < 0 || tokens[op].kind !== 'operator') return;
		const first = nextAt(tokens, op);
		if (first < 0) return;
		if (tokens[first].kind === 'string') {
			found.push({
				start,
				end: first,
				values: [first],
				negated: tokens[op].text.startsWith('!')
			});
			return;
		}
		if (tokens[first].text !== '[') return;
		const values: number[] = [];
		let end = first;
		while (end + 1 < tokens.length && tokens[end].text !== ']') {
			end++;
			if (tokens[end].kind === 'string') values.push(end);
		}
		found.push({ start, end, values, negated: tokens[op].text.startsWith('!') });
	});
	return found;
}

/** The tags a query asks, each once. */
export function askedTags(query: string): AskedTag[] {
	const tokens = tokenizeBuildQl(query);
	const asked: AskedTag[] = [];
	for (const comparison of tagComparisons(tokens)) {
		for (const i of comparison.values) {
			const value = unquote(tokens[i].text);
			if (!asked.some((a) => a.value === value && a.without === comparison.negated)) {
				asked.push({ value, without: comparison.negated });
			}
		}
	}
	return asked;
}

/** The tokens without `start` to `end`, and the `&` or `|` that joined them to the rest. */
function withoutClause(tokens: BuildQlToken[], start: number, end: number): BuildQlToken[] {
	const before = previousAt(tokens, start);
	if (before >= 0 && ['&', '|'].includes(tokens[before].text)) {
		return [...tokens.slice(0, previousAt(tokens, before) + 1), ...tokens.slice(end + 1)];
	}
	const after = nextAt(tokens, end);
	if (after >= 0 && ['&', '|'].includes(tokens[after].text)) {
		return [...tokens.slice(0, start), ...tokens.slice(nextAt(tokens, after))];
	}
	return [...tokens.slice(0, start), ...tokens.slice(end + 1)];
}

/** The tokens without a value of a list, and its comma. */
function withoutListItem(tokens: BuildQlToken[], i: number): BuildQlToken[] {
	const after = nextAt(tokens, i);
	if (tokens[after]?.text === ',') {
		return [...tokens.slice(0, i), ...tokens.slice(nextAt(tokens, after))];
	}
	const before = previousAt(tokens, i);
	if (tokens[before]?.text === ',') {
		return [...tokens.slice(0, before), ...tokens.slice(i + 1)];
	}
	return [...tokens.slice(0, i), ...tokens.slice(i + 1)];
}

/** The query without a tag it asks: the value leaves its list, and a comparison left without values
 *  leaves the query. */
export function withoutTag(query: string, tag: AskedTag): string {
	let tokens = tokenizeBuildQl(query);
	for (const comparison of tagComparisons(tokens).reverse()) {
		if (comparison.negated !== tag.without) continue;
		const hits = comparison.values.filter((i) => unquote(tokens[i].text) === tag.value);
		if (hits.length === 0) continue;
		if (hits.length === comparison.values.length) {
			tokens = withoutClause(tokens, comparison.start, comparison.end);
		} else {
			for (const i of hits.reverse()) tokens = withoutListItem(tokens, i);
		}
	}
	for (;;) {
		const open = tokens.findIndex(
			(t, i) => t.text === '(' && tokens[nextAt(tokens, i)]?.text === ')'
		);
		if (open < 0) break;
		tokens = withoutClause(tokens, open, nextAt(tokens, open));
	}
	return tokens
		.map((t) => t.text)
		.join('')
		.trim();
}

/** The query that also asks a tag, or the cards without it. */
export function withTag(query: string, value: string, without = false): string {
	const clause = `ct ${without ? '!==' : '=='} ${JSON.stringify(value)}`;
	const tokens = tokenizeBuildQl(query.trim());
	if (tokens.length === 0) return clause;
	let depth = 0;
	const joinsWithOr = tokens.some((t) => {
		if (t.text === '(') depth++;
		else if (t.text === ')') depth--;
		return t.text === '|' && depth === 0;
	});
	return `${joinsWithOr ? `(${query.trim()})` : query.trim()} & ${clause}`;
}
