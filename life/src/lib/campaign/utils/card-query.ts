/** Card filters that can say themselves as a BuildQL query, so a widget can send its cards to a search.
 *  Only a filter a query says exactly gets one. A tag says itself with `card_tag` (`ct`), which only
 *  arkham-starter.com's tag search knows, so a query with it goes there and the rest to arkham.build. A
 *  filter on a tag read off the very words a text search looks for (the bold actions, Fast) says the
 *  text instead, for arkham.build, unless the query it joins asks the tags anyway: then it says the tag,
 *  which finds exactly its cards. */
import type { Card } from '@5argon/arkham-kohaku';
import { asksCardTags } from '@5argon/arkham-life-ui/buildql';
import { saysExactly, tabooVersionsCounted, type TabooVersions } from './card-forms';

export type CardFilter = ((c: Card) => boolean) & {
	/** The filter in BuildQL, said exactly or not, to join into a bigger query. */
	readonly query?: string;
	/** The same filter said with the tags, where `query` says it with text for arkham.build: what a query
	 *  that asks the tags anyway takes instead. */
	readonly tagQuery?: string;
	/** The same filter in BuildQL, when it says it exactly. */
	readonly buildQl?: string;
};

/** The filter, saying itself as `query`, and as `buildQl` when that finds the cards it takes. A filter
 *  said with text can give `tagQuery`, how it says itself among tags. */
export function queried(
	filter: (c: Card) => boolean,
	query: string,
	tagQuery?: string
): CardFilter {
	const queriedFilter = (c: Card) => filter(c);
	// One answer for each set of taboo forms counted.
	const exact = new Map<TabooVersions, boolean>();
	return Object.defineProperties(queriedFilter, {
		query: { value: query },
		tagQuery: { value: tagQuery },
		buildQl: {
			get: () => {
				const taboo = tabooVersionsCounted();
				if (!exact.has(taboo)) exact.set(taboo, saysExactly(queriedFilter));
				return exact.get(taboo) ? query : undefined;
			}
		}
	});
}

/** Filters that count a bonded card's tags only when that card is itself of the kind asked: a bonded
 *  event's Fight puts no asset in a list of Fight assets. A query can't say it. */
const BONDED_ALIKE = new WeakSet<CardFilter>();

/** Marks the filter as one of them. */
export function bondedAlike(filter: CardFilter): CardFilter {
	BONDED_ALIKE.add(filter);
	return filter;
}

/** The filter joined from others, marked when one of them is. */
const keepingMark = (joined: CardFilter, parts: CardFilter[]): CardFilter =>
	parts.some((f) => BONDED_ALIKE.has(f)) ? bondedAlike(joined) : joined;

/** A query to join with `joiner`: in parentheses when it joins its own parts with the other one. */
function joinable(query: string, joiner: '&' | '|' = '&'): string {
	const other = joiner === '&' ? '|' : '&';
	let depth = 0;
	let quote = false;
	for (const ch of query) {
		if (ch === '"') quote = !quote;
		else if (quote) continue;
		else if (ch === '(') depth++;
		else if (ch === ')') depth--;
		else if (ch === other && depth === 0) return `(${query})`;
	}
	return query;
}

/** Every one of the queries, joined with `&`; undefined when one of them is. */
export function allQueries(...queries: (string | undefined | null)[]): string | undefined {
	if (queries.some((q) => q === undefined || q === null)) return undefined;
	return (queries as string[])
		.filter((q) => q !== '')
		.map((q) => joinable(q))
		.join(' & ');
}

/** A widget's search as one query: the cards of its scope (`ia = "01001"`) that the query finds, among the
 *  cards a deck chooses. `lvl >= 0` leaves out signatures, bonded cards and weaknesses, which have no
 *  level, as the widgets do (a missing level fails a comparison, on arkham.build too). */
export function searchQueryOf({ scope, query }: { scope: string | null; query: string }): string {
	return [scope, 'lvl >= 0', query ? joinable(query) : ''].filter(Boolean).join(' & ');
}

/** A filter's query among tags: its tag form, when it has one. */
const tagged = (f: CardFilter): string | undefined => f.tagQuery ?? f.query;

/** A list as a query among tags. With `bonded: 'alike'` a bonded card's tags count only when that card has
 *  the type and the traits the query asks. */
export interface CardRule {
	rule: string;
	bonded?: 'alike';
}

/** The cards of a scope that a filter takes, as one query that asks the tags themselves. The tags package
 *  works a widget's list out from it, asking each form of a card on its own as the widget does, so it
 *  need not say the cards exactly the way a search must. Null for a filter without a query. */
export function ruleOf(scope: string | null, filter: CardFilter): CardRule | null {
	const query = tagged(filter);
	if (query === undefined) return null;
	const rule = searchQueryOf({ scope, query });
	return BONDED_ALIKE.has(filter) ? { rule, bonded: 'alike' } : { rule };
}

/** The joined query, or the same joined from the tag forms once it asks the tags anyway; and the tag
 *  form, for a bigger query to take. */
function joined(plain: string, tags: string): [string, string?] {
	return asksCardTags(plain) ? [tags] : [plain, tags === plain ? undefined : tags];
}

/** Every one of the filters. Says itself when each of them does. */
export function allOf(...filters: CardFilter[]): CardFilter {
	const all = (c: Card) => filters.every((f) => f(c));
	const plain = allQueries(...filters.map((f) => f.query));
	if (plain === undefined) return all;
	return keepingMark(queried(all, ...joined(plain, allQueries(...filters.map(tagged))!)), filters);
}

/** Any of the filters. Says itself when each of them does. */
export function anyOf(...filters: CardFilter[]): CardFilter {
	const any = (c: Card) => filters.some((f) => f(c));
	if (filters.some((f) => f.query === undefined)) return any;
	const either = (queries: string[]) => queries.map((q) => joinable(q, '|')).join(' | ');
	return keepingMark(
		queried(
			any,
			...joined(either(filters.map((f) => f.query!)), either(filters.map((f) => tagged(f)!)))
		),
		filters
	);
}

/** A string value, quoted for BuildQL. */
export const quoted = (value: string): string => JSON.stringify(value.toLowerCase());

/** A field equal to one of the values: `tr == "tome"`, `tr ?? ["spell", "insight"]`. */
export const oneOf = (field: string, values: readonly string[]): string =>
	values.length === 1
		? `${field} == ${quoted(values[0])}`
		: `${field} ?? [${values.map(quoted).join(', ')}]`;

/** A field equal to none of the values: `tr !== "ally"`, `cls !?? ["guardian", "neutral"]`. */
export const noneOf = (field: string, values: readonly string[]): string =>
	values.length === 1
		? `${field} !== ${quoted(values[0])}`
		: `${field} !?? [${values.map(quoted).join(', ')}]`;

/** Where the query of a widget on an investigator's page starts: the cards that investigator, or the
 *  parallel, can take. */
export const accessOf = (code: string): string => `ia = ${JSON.stringify(code)}`;
