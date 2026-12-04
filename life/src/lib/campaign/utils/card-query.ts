/** Card filters that can say themselves as a BuildQL query, so a widget can send its cards to
 *  arkham.build's search. Only a filter BuildQL says exactly gets one. A tag gets one only when it is
 *  read off the very words the query looks for (the bold actions); a text search that only roughly
 *  follows a tag would drift from it. */
import type { Card } from '@5argon/arkham-kohaku';

export type CardFilter = ((c: Card) => boolean) & {
	/** The same filter in BuildQL, when it says it exactly. */
	buildQl?: string;
};

/** The filter, saying itself as `buildQl`. */
export function queried(filter: (c: Card) => boolean, buildQl: string): CardFilter {
	return Object.assign((c: Card) => filter(c), { buildQl });
}

/** A query to join with `&`: in parentheses when it joins its own parts with `|`. */
function joinable(query: string): string {
	let depth = 0;
	for (const ch of query) {
		if (ch === '(') depth++;
		else if (ch === ')') depth--;
		else if (ch === '|' && depth === 0) return `(${query})`;
	}
	return query;
}

/** Every one of the queries, joined with `&`; undefined when one of them is. */
export function allQueries(...queries: (string | undefined | null)[]): string | undefined {
	if (queries.some((q) => q === undefined || q === null)) return undefined;
	return (queries as string[])
		.filter((q) => q !== '')
		.map(joinable)
		.join(' & ');
}

/** Every one of the filters. Says itself when each of them does. */
export function allOf(...filters: CardFilter[]): CardFilter {
	const all = (c: Card) => filters.every((f) => f(c));
	const buildQl = allQueries(...filters.map((f) => f.buildQl));
	return buildQl === undefined ? all : queried(all, buildQl);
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
