import { fieldName, tokenizeBuildQl, type BuildQlToken } from './buildql.js';

/**
 * Runs a BuildQL query here, for the fields a site can read off its own cards, so a query about the
 * tags (`card_tag`, `ct`) finds its cards without arkham.build. The comparisons work as arkham.build's
 * do: `=` finds the words in order a little apart, each maybe part of a longer word, and `==` the whole
 * value of a string field or the exact words in a text field; a list compares any of its values (`?`,
 * `??`), or none of them (`!?`, `!??`). `&` binds before `|`.
 *
 * A `card_tag` value is a tag or compound id, and may ask for details of the tag in braces:
 * `ct == "chaos-bag-add-curse{value:2}"`, `ct == "cost-free-spend-resource{source:!card}"`, where `!`
 * is "anything but", and `>=`, `<=`, `>`, `<` compare a number: `{comparison:max,value:>=2}`. Like the
 * rest of a query, the case of the letters doesn't matter.
 */

/** A tag of a card as its details: `{ type: "chaos-bag-add-curse", value: 2 }`. */
export interface BuildQlTag {
	type: string;
	[detail: string]: unknown;
}

/** How a site reads a field off its cards. */
export type BuildQlFieldReader<C> =
	| { kind: 'string' | 'text'; values: (card: C) => readonly string[] }
	| { kind: 'number'; value: (card: C) => number | null | undefined }
	| { kind: 'boolean'; value: (card: C) => boolean | null | undefined }
	/** Tags and compounds, with their details. */
	| { kind: 'tag'; tags: (card: C) => readonly BuildQlTag[] }
	/** Whether the card is one the investigator of this code can take. */
	| { kind: 'access'; allows: (card: C, investigator: string) => boolean };

/** What is wrong with a query: it ends too early, a token doesn't belong where it is, or it asks fields
 *  the site can't read. */
export type BuildQlError =
	{ kind: 'end' } | { kind: 'unexpected'; text: string } | { kind: 'unread'; fields: string[] };

class QueryError extends Error {
	constructor(readonly problem: BuildQlError) {
		super(problem.kind);
	}
}

type Value = string | number | boolean | null | RegExp;

type Node =
	| { join: '&' | '|'; left: Node; right: Node }
	| { field: string; operator: string; value: Value | Value[] };

const COMPARISONS = ['!??', '!==', '!=', '==', '!?', '??', '>=', '<=', '=', '?', '>', '<'];

/** The query as a tree, or what is wrong with it. */
function parse(query: string): { tree: Node | null } | { error: BuildQlError } {
	const tokens = tokenizeBuildQl(query).filter((t) => t.kind !== 'space');
	let at = 0;
	const peek = (): BuildQlToken | undefined => tokens[at];
	const fail = (token?: BuildQlToken): never => {
		throw new QueryError(token ? { kind: 'unexpected', text: token.text } : { kind: 'end' });
	};

	const value = (): Value => {
		const t = tokens[at++];
		if (!t) return fail();
		if (t.kind === 'string') return t.text.slice(1, -1).replace(/\\(.)/g, '$1');
		if (t.kind === 'number') return Number(t.text);
		if (t.kind === 'keyword') {
			const word = t.text.toLowerCase();
			return word === 'true' ? true : word === 'false' ? false : null;
		}
		if (t.kind === 'regex') return new RegExp(t.text.slice(1, -1), 'i');
		return fail(t);
	};

	const comparison = (): Node => {
		const t = tokens[at++];
		if (!t || t.kind !== 'field') return fail(t);
		const op = tokens[at++];
		if (!op || op.kind !== 'operator' || !COMPARISONS.includes(op.text)) return fail(op);
		let v: Value | Value[];
		if (peek()?.text === '[') {
			at++;
			const list: Value[] = [];
			while (peek() && peek()!.text !== ']') {
				list.push(value());
				if (peek()?.text === ',') at++;
			}
			if (tokens[at]?.text !== ']') return fail(tokens[at]);
			at++;
			v = list;
		} else v = value();
		return { field: fieldName(t.text), operator: op.text, value: v };
	};

	const term = (): Node => {
		if (peek()?.text === '(') {
			at++;
			const inner = or();
			if (tokens[at]?.text !== ')') return fail(tokens[at]);
			at++;
			return inner;
		}
		return comparison();
	};
	const and = (): Node => {
		let left = term();
		while (peek()?.text === '&') {
			at++;
			left = { join: '&', left, right: term() };
		}
		return left;
	};
	const or = (): Node => {
		let left = and();
		while (peek()?.text === '|') {
			at++;
			left = { join: '|', left, right: and() };
		}
		return left;
	};

	try {
		if (tokens.length === 0) return { tree: null };
		const tree = or();
		if (at < tokens.length) fail(tokens[at]);
		return { tree };
	} catch (e) {
		if (e instanceof QueryError) return { error: e.problem };
		throw e;
	}
}

/** The words in order, at most 20 characters apart, each maybe part of a longer word. */
const fuzzy = (needle: string, haystack: string): boolean =>
	new RegExp(
		needle
			.toLowerCase()
			.split(/\s+/)
			.filter(Boolean)
			.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
			.join('[^]{0,20}')
	).test(haystack.toLowerCase());

/** How a detail is compared: equal, anything but (`!`), or a number at least or at most (`>=2`). */
type DetailComparison = '=' | '!' | '>=' | '<=' | '>' | '<';

interface AskedDetail {
	key: string;
	comparison: DetailComparison;
	value: string;
}

/** A detail as asked in braces, `value:2`, `source:!card`, `value:>=2`. */
export function readDetail(pair: string): AskedDetail {
	const at = pair.indexOf(':');
	const key = (at < 0 ? pair : pair.slice(0, at)).trim();
	const asked = at < 0 ? '' : pair.slice(at + 1).trim();
	const comparison = (['>=', '<=', '!', '>', '<'] as const).find((c) => asked.startsWith(c)) ?? '=';
	return { key, comparison, value: asked.slice(comparison === '=' ? 0 : comparison.length).trim() };
}

/** A `card_tag` value: the id, and the details asked of it. */
function tagNeedle(text: string): { id: string; details: AskedDetail[] } {
	const m = /^([^{]*)(?:\{(.*)\})?$/.exec(text.trim())!;
	const details = (m[2] ?? '')
		.split(',')
		.map(readDetail)
		.filter((d) => d.key);
	return { id: m[1].trim().toLowerCase(), details };
}

/** Whether a tag has a detail the way it is asked. A number comparison needs a number. */
function hasDetail(tag: BuildQlTag, { key, comparison, value }: AskedDetail): boolean {
	const own = detailOf(tag, key);
	if (comparison === '=') return own === value.toLowerCase();
	if (comparison === '!') return own !== value.toLowerCase();
	const n = Number(own);
	const wanted = Number(value);
	if (own === '' || Number.isNaN(n) || Number.isNaN(wanted)) return false;
	if (comparison === '>=') return n >= wanted;
	if (comparison === '<=') return n <= wanted;
	return comparison === '>' ? n > wanted : n < wanted;
}

/** A detail of a tag as text, its name and value in any case: `frombank` reads `fromBank`. Empty when
 *  the tag doesn't have it. */
function detailOf(tag: BuildQlTag, key: string): string {
	const name = Object.keys(tag).find((k) => k.toLowerCase() === key.toLowerCase());
	return name === undefined ? '' : String(tag[name] ?? '').toLowerCase();
}

/** Whether one value of a card meets one value of the query. */
function meets(
	reader: BuildQlFieldReader<unknown>,
	card: unknown,
	exact: boolean,
	want: Value
): boolean {
	switch (reader.kind) {
		case 'string':
		case 'text': {
			const values = reader.values(card).map((v) => v.toLowerCase());
			if (want === null) return values.length === 0;
			if (want instanceof RegExp) return values.some((v) => want.test(v));
			const w = String(want).toLowerCase();
			if (exact) return values.some((v) => (reader.kind === 'string' ? v === w : v.includes(w)));
			return values.some((v) => fuzzy(w, v));
		}
		case 'number': {
			const v = reader.value(card);
			return want === null ? v === null || v === undefined : v === want;
		}
		case 'boolean': {
			const v = reader.value(card) ?? false;
			return want === null ? false : v === want;
		}
		case 'tag': {
			if (typeof want !== 'string') return false;
			const { id, details } = tagNeedle(want);
			return reader
				.tags(card)
				.some(
					(t) =>
						(exact ? t.type === id : t.type.includes(id)) && details.every((d) => hasDetail(t, d))
				);
		}
		case 'access':
			return typeof want === 'string' && reader.allows(card, want);
	}
}

function holds(
	node: Node,
	card: unknown,
	readers: Record<string, BuildQlFieldReader<unknown>>
): boolean {
	if ('join' in node)
		return node.join === '&'
			? holds(node.left, card, readers) && holds(node.right, card, readers)
			: holds(node.left, card, readers) || holds(node.right, card, readers);
	const reader = readers[node.field];
	const { operator: op, value } = node;
	const exact = op.includes('==') || op.includes('??');
	const negated = op.startsWith('!');
	if (Array.isArray(value)) {
		const any = value.some((v) => meets(reader, card, exact, v));
		return negated ? !any : any;
	}
	if (['>', '>=', '<', '<='].includes(op)) {
		if (reader.kind !== 'number') return false;
		const v = reader.value(card);
		if (typeof v !== 'number' || typeof value !== 'number') return false;
		return op === '>' ? v > value : op === '>=' ? v >= value : op === '<' ? v < value : v <= value;
	}
	const met = meets(reader, card, exact, value);
	return negated ? !met : met;
}

/** The fields a query uses that the site can't read. */
function unreadFields(node: Node, readers: Record<string, unknown>): string[] {
	if ('join' in node)
		return [...unreadFields(node.left, readers), ...unreadFields(node.right, readers)];
	return readers[node.field] ? [] : [node.field];
}

/** The query as a test of a card, or what is wrong with it. An empty query finds every card. */
export function compileBuildQl<C>(
	query: string,
	readers: Record<string, BuildQlFieldReader<C>>
): { test: (card: C) => boolean } | { error: BuildQlError } {
	const parsed = parse(query);
	if ('error' in parsed) return parsed;
	const { tree } = parsed;
	if (!tree) return { test: () => true };
	const unread = [...new Set(unreadFields(tree, readers))];
	if (unread.length) return { error: { kind: 'unread', fields: unread } };
	const r = readers as Record<string, BuildQlFieldReader<unknown>>;
	return { test: (card) => holds(tree, card, r) };
}
