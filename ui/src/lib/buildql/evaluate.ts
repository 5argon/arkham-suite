import { fieldName, tokenizeBuildQl, type BuildQlToken } from './buildql.js';

/**
 * Runs a BuildQL query here, for the fields a site can read off its own cards, so a query about the
 * tags (`card_tag`, `ct`) finds its cards without arkham.build. The comparisons work as arkham.build's
 * do: `=` finds the words in order a little apart, each maybe part of a longer word, and `==` the whole
 * value of a string field or the exact words in a text field; a list compares any of its values (`?`,
 * `??`), or none of them (`!?`, `!??`). Numbers can be worked out on either side, `hp + sa >= co * 2`,
 * and a missing one (no sanity) makes the sum missing and the comparison false, as on arkham.build.
 * `&` binds before `|`.
 *
 * A `card_tag` value is a tag or compound id, and may ask for parameters of the tag in braces:
 * `ct == "chaos-bag-add-curse{value:2}"`, `ct == "cost-free-spend-resource{source:!card}"`, where `!`
 * is "anything but", and `>=`, `<=`, `>`, `<` compare a number: `{comparison:max,value:>=2}`. Like the
 * rest of a query, the case of the letters doesn't matter.
 */

/** A tag of a card as its parameters: `{ type: "chaos-bag-add-curse", value: 2 }`. */
export interface BuildQlTag {
	type: string;
	[parameter: string]: unknown;
}

/** How a site reads a field off its cards. */
export type BuildQlFieldReader<C> =
	| { kind: 'string' | 'text'; values: (card: C) => readonly string[] }
	| { kind: 'number'; value: (card: C) => number | null | undefined }
	| { kind: 'boolean'; value: (card: C) => boolean | null | undefined }
	/** Tags and compounds, with their parameters. */
	| { kind: 'tag'; tags: (card: C) => readonly BuildQlTag[] }
	/** Whether the card is one the investigator of this code can take. */
	| { kind: 'access'; allows: (card: C, investigator: string) => boolean };

/** What is wrong with a query: it ends too early, a token doesn't belong where it is, or it asks fields
 *  the site can't read. */
export type BuildQlError =
	{ kind: 'end' } | { kind: 'unexpected'; text: string } | { kind: 'unread'; fields: string[] };

class QueryError extends Error {
	readonly problem: BuildQlError;
	constructor(problem: BuildQlError) {
		super(problem.kind);
		this.problem = problem;
	}
}

type Value = string | number | boolean | null | RegExp;

/** A query as arkham.build's parser reads it: `*` `/` `%` before `+` `-`, those before one comparison,
 *  that before `&`, and `&` before `|`. */
type Node =
	| { join: '&' | '|'; left: Node; right: Node }
	| { compare: string; left: Node; right: Node | { list: Value[] } }
	| { arithmetic: string; left: Node; right: Node }
	| { field: string }
	| { value: Value };

const COMPARISONS = ['!??', '!==', '!=', '==', '!?', '??', '>=', '<=', '=', '?', '>', '<'];

/** The query as a tree, or what is wrong with it. */
function parse(query: string): { tree: Node | null } | { error: BuildQlError } {
	const tokens = tokenizeBuildQl(query).filter((t) => t.kind !== 'space');
	let at = 0;
	const peek = (): BuildQlToken | undefined => tokens[at];
	const fail = (token?: BuildQlToken): never => {
		throw new QueryError(token ? { kind: 'unexpected', text: token.text } : { kind: 'end' });
	};

	const value = (t: BuildQlToken): Value => {
		if (t.kind === 'string') return t.text.slice(1, -1).replace(/\\(.)/g, '$1');
		if (t.kind === 'number') return Number(t.text);
		if (t.kind === 'keyword') {
			const word = t.text.toLowerCase();
			return word === 'true' ? true : word === 'false' ? false : null;
		}
		if (t.kind === 'regex') return new RegExp(t.text.slice(1, -1), 'i');
		return fail(t);
	};

	const primary = (): Node => {
		const t = tokens[at++];
		if (!t) return fail();
		if (t.text === '(') {
			const inner = or();
			if (tokens[at]?.text !== ')') return fail(tokens[at]);
			at++;
			return inner;
		}
		if (t.kind === 'field') return { field: fieldName(t.text) };
		return { value: value(t) };
	};
	const arithmetic = (ops: string[], next: () => Node) => (): Node => {
		let left = next();
		while (peek()?.kind === 'operator' && ops.includes(peek()!.text)) {
			const op = tokens[at++].text;
			left = { arithmetic: op, left, right: next() };
		}
		return left;
	};
	const multiplicative = arithmetic(['*', '/', '%'], primary);
	const additive = arithmetic(['+', '-'], multiplicative);

	const comparison = (): Node => {
		const left = additive();
		const op = peek();
		if (op?.kind !== 'operator' || !COMPARISONS.includes(op.text)) return left;
		at++;
		if (peek()?.text !== '[') return { compare: op.text, left, right: additive() };
		at++;
		const list: Value[] = [];
		while (peek() && peek()!.text !== ']') {
			list.push(value(tokens[at++]));
			if (peek()?.text === ',') at++;
		}
		if (tokens[at]?.text !== ']') return fail(tokens[at]);
		at++;
		return { compare: op.text, left, right: { list } };
	};
	const and = (): Node => {
		let left = comparison();
		while (peek()?.text === '&') {
			at++;
			left = { join: '&', left, right: comparison() };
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

/** How a parameter is compared: equal, anything but (`!`), or a number at least or at most (`>=2`). */
type ParameterComparison = '=' | '!' | '>=' | '<=' | '>' | '<';

interface AskedParameter {
	key: string;
	comparison: ParameterComparison;
	value: string;
}

/** A parameter as asked in braces, `value:2`, `source:!card`, `value:>=2`. */
export function readParameter(pair: string): AskedParameter {
	const at = pair.indexOf(':');
	const key = (at < 0 ? pair : pair.slice(0, at)).trim();
	const asked = at < 0 ? '' : pair.slice(at + 1).trim();
	const comparison = (['>=', '<=', '!', '>', '<'] as const).find((c) => asked.startsWith(c)) ?? '=';
	return { key, comparison, value: asked.slice(comparison === '=' ? 0 : comparison.length).trim() };
}

/** A `card_tag` value: the id, and the parameters asked of it. */
function tagNeedle(text: string): { id: string; parameters: AskedParameter[] } {
	const m = /^([^{]*)(?:\{(.*)\})?$/.exec(text.trim())!;
	const parameters = (m[2] ?? '')
		.split(',')
		.map(readParameter)
		.filter((d) => d.key);
	return { id: m[1].trim().toLowerCase(), parameters };
}

/** Whether a tag has a parameter the way it is asked. A number comparison needs a number. */
function hasParameter(tag: BuildQlTag, { key, comparison, value }: AskedParameter): boolean {
	const name = Object.keys(tag).find((k) => k.toLowerCase() === key.toLowerCase());
	const own = parameterValues(name === undefined ? undefined : tag[name]).map((v) =>
		v.toLowerCase()
	);
	if (comparison === '=') return own.includes(value.toLowerCase());
	if (comparison === '!') return !own.includes(value.toLowerCase());
	const wanted = Number(value);
	return own.some((text) => {
		const n = Number(text);
		if (text === '' || Number.isNaN(n) || Number.isNaN(wanted)) return false;
		if (comparison === '>=') return n >= wanted;
		if (comparison === '<=') return n <= wanted;
		return comparison === '>' ? n > wanted : n < wanted;
	});
}

/**
 * What a parameter of a tag holds, as the texts a query asks: each item of a list, `top 9` for a range of
 * cards, and an empty text when the tag doesn't have it.
 */
export function parameterValues(value: unknown): string[] {
	if (value === undefined || value === null) return [''];
	if (Array.isArray(value)) return value.map(String);
	if (typeof value === 'object') return [Object.values(value).map(String).join(' ')];
	return [String(value)];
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
			const { id, parameters } = tagNeedle(want);
			return reader
				.tags(card)
				.some(
					(t) =>
						(exact ? t.type === id : t.type.includes(id)) &&
						parameters.every((d) => hasParameter(t, d))
				);
		}
		case 'access':
			return typeof want === 'string' && reader.allows(card, want);
	}
}

type Readers = Record<string, BuildQlFieldReader<unknown>>;

/** A side of a comparison as a number, the way arkham.build works it out: a missing one (no sanity,
 *  an X cost) makes the whole sum missing, as does dividing by 0. */
function numberOf(node: Node, card: unknown, readers: Readers): number | null {
	if ('value' in node) return typeof node.value === 'number' ? node.value : null;
	if ('field' in node) {
		const reader = readers[node.field];
		return reader.kind === 'number' ? (reader.value(card) ?? null) : null;
	}
	if (!('arithmetic' in node)) return null;
	const l = numberOf(node.left, card, readers);
	const r = numberOf(node.right, card, readers);
	if (l === null || r === null) return null;
	switch (node.arithmetic) {
		case '+':
			return l + r;
		case '-':
			return l - r;
		case '*':
			return l * r;
		case '/':
			return r === 0 ? null : l / r;
		default:
			return r === 0 ? null : l % r;
	}
}

function holds(node: Node, card: unknown, readers: Readers): boolean {
	if ('join' in node)
		return node.join === '&'
			? holds(node.left, card, readers) && holds(node.right, card, readers)
			: holds(node.left, card, readers) || holds(node.right, card, readers);
	if ('field' in node) {
		const reader = readers[node.field];
		return reader.kind === 'boolean' && reader.value(card) === true;
	}
	if (!('compare' in node)) return false;
	const { compare: op, left, right } = node;
	const exact = op.includes('==') || op.includes('??');
	const negated = op.startsWith('!');
	const ordered = ['>', '>=', '<', '<='].includes(op);
	// A field against a value or a list: what that field is, a tag, access, text, decides.
	if ('field' in left && ('list' in right || ('value' in right && !ordered))) {
		const reader = readers[left.field];
		const wanted = 'list' in right ? right.list : [right.value];
		const met = wanted.some((v) => meets(reader, card, exact, v));
		return negated ? !met : met;
	}
	if ('list' in right) return false;
	// Numbers, maybe worked out: a missing one fails an ordering and equals only a missing one.
	const l = numberOf(left, card, readers);
	const r = numberOf(right, card, readers);
	if (ordered) {
		if (l === null || r === null) return false;
		return op === '>' ? l > r : op === '>=' ? l >= r : op === '<' ? l < r : l <= r;
	}
	const equal = l === r;
	return negated ? !equal : equal;
}

/** The fields a query uses that the site can't read. */
function unreadFields(node: Node, readers: Record<string, unknown>): string[] {
	if ('field' in node) return readers[node.field] ? [] : [node.field];
	if ('left' in node) {
		const right = 'list' in node.right ? [] : unreadFields(node.right, readers);
		return [...unreadFields(node.left, readers), ...right];
	}
	return [];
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
	const r = readers as Readers;
	return { test: (card) => holds(tree, card, r) };
}
