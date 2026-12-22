import { isBetween, isCompoundTagType, isBaseTagType, type BaseTagType } from '@5argon/arkham-tags';
import { parameterValues } from '@5argon/arkham-life-ui/buildql';

import { picksOf, tabHref, valueName } from '$lib/tag-explorer';
import { parametersOf } from '$lib/tag-study';

/**
 * A search for cards by their tags, as the search tab builds it: groups of tags that a card has all of,
 * any of, or none of.
 */
export interface TagConditions {
	/** Whether a card has to fit every group, or any of them. */
	fits: 'every' | 'any';
	groups: TagGroup[];
}

export const wantedKinds = ['all', 'any', 'none'] as const;

export interface TagGroup {
	wanted: (typeof wantedKinds)[number];
	tags: WantedTag[];
}

export interface WantedTag {
	id: string;
	/** The ones that have to be one of some values. Any value will do for the rest. */
	parameters: WantedParameter[];
}

/** Any of the values, or a number from one to another. */
export interface WantedParameter {
	name: string;
	/** An empty one is a card that leaves the parameter out. */
	values: string[];
	from?: number;
	to?: number;
}

export const asksNothing = ({ values, from, to }: WantedParameter): boolean =>
	values.length === 0 && from === undefined && to === undefined;

export const isNumber = (value: string): boolean => /^\d+$/.test(value);

export const noConditions = (): TagConditions => ({
	fits: 'every',
	groups: [{ wanted: 'all', tags: [] }]
});

const PARAM = 'tags';

/** Stands for an empty value in the address. */
const NONE = '~';

function writeParameter({ name, values, from, to }: WantedParameter): string {
	const range = from === undefined && to === undefined ? [] : [`${from ?? ''}-${to ?? ''}`];
	return `${name}=${[...range, ...values.map((value) => value || NONE)].join('.')}`;
}

const writeTag = ({ id, parameters }: WantedTag): string =>
	parameters.length === 0 ? id : `${id}(${parameters.map(writeParameter).join('|')})`;

/** For the address of the page: `all:c-draw,chaos-bag-add-curse(value=2-.dynamic);none:c-bless`. */
export function writeConditions({ fits, groups }: TagConditions): string {
	if (groups.length === 1 && groups[0].tags.length === 0 && groups[0].wanted === 'all') return '';
	const written = groups.map(({ wanted, tags }) => `${wanted}:${tags.map(writeTag).join(',')}`);
	return [...(fits === 'any' ? ['or'] : []), ...written].join(';');
}

function readTag(text: string): WantedTag[] {
	const [, id = '', inside = ''] = /^([a-z0-9-]+)(?:\((.*)\))?$/.exec(text) ?? [];
	if (isCompoundTagType(id)) return [{ id, parameters: [] }];
	if (!isBaseTagType(id)) return [];
	const known = new Map(parametersOf(id).map((p) => [p.name, p.values.map((v) => v.value)]));
	const parameters = inside.split('|').flatMap((part) => {
		const [name, written = ''] = part.split('=');
		if (!known.has(name)) return [];
		const parts = written.split('.');
		const [, from, to] = /^(\d*)-(\d*)$/.exec(parts[0]) ?? [];
		const wanted: WantedParameter = {
			name,
			values: parts.map((v) => (v === NONE ? '' : v)).filter((v) => known.get(name)!.includes(v)),
			...(from ? { from: Number(from) } : {}),
			...(to ? { to: Number(to) } : {})
		};
		return asksNothing(wanted) ? [] : [wanted];
	});
	return [{ id, parameters }];
}

/** From the address. Anything it can't read, like a tag that has since been renamed, is left out. */
export function readConditions(text: string | null): TagConditions {
	const parts = (text ?? '').split(';').filter(Boolean);
	const groups = parts.flatMap((part) => {
		const [wanted, tags = ''] = part.split(/:(.*)/s);
		const kind = wantedKinds.find((k) => k === wanted);
		return kind ? [{ wanted: kind, tags: tags.split(',').flatMap(readTag) }] : [];
	});
	if (groups.length === 0) return noConditions();
	return { fits: parts[0] === 'or' ? 'any' : 'every', groups };
}

export const conditionsOf = (url: { searchParams: Pick<URLSearchParams, 'get'> }): TagConditions =>
	readConditions(url.searchParams.get(PARAM));

/** The address's parameters with these conditions, for `withParams`. */
export const conditionParams = (conditions: TagConditions): Record<string, string | null> => ({
	[PARAM]: writeConditions(conditions) || null,
	q: null
});

/** The values that a tag's page was narrowed to. */
function narrowed(
	type: BaseTagType,
	where: Record<string, unknown>,
	unless: Record<string, unknown>
): WantedParameter[] {
	return parametersOf(type).flatMap(({ name, values }) => {
		if (!(name in where) && !(name in unless)) return [];
		const asked = where[name];
		if (isBetween(asked)) return [{ name, values: [], from: asked.from, to: asked.to }];
		const fits = (value: string, asked: unknown) => parameterValues(asked).includes(value);
		const left = values
			.map(({ value }) => value)
			.filter((value) => !(name in where) || fits(value, where[name]))
			.filter((value) => !(name in unless) || !fits(value, unless[name]));
		if (left.length === 0) return [];
		// One number is from itself to itself, which the search tab can widen.
		return left.length === 1 && isNumber(left[0])
			? [{ name, values: [], from: Number(left[0]), to: Number(left[0]) }]
			: [{ name, values: left }];
	});
}

/** The search tab with one tag in it already. */
export function searchHref(
	id: string,
	where: Record<string, unknown> = {},
	unless: Record<string, unknown> = {},
	/** The card also has one of these, as a compound member's `onlyWith` asks. */
	onlyWith: readonly string[] = []
): string {
	const tags = isBaseTagType(id)
		? picksOf(where).map((pick) => ({ id, parameters: narrowed(id, pick, unless) }))
		: [{ id, parameters: [] }];
	const also: TagGroup[] =
		onlyWith.length > 0
			? [{ wanted: 'any', tags: onlyWith.map((other) => ({ id: other, parameters: [] })) }]
			: [];
	const written = writeConditions({ fits: 'every', groups: [{ wanted: 'all', tags }, ...also] });
	return `${tabHref('search')}&${new URLSearchParams({ [PARAM]: written })}`;
}

function waysToAsk({ name, values, from, to }: WantedParameter): string[][] {
	const range = [
		...(from === undefined ? [] : [`${name}:>=${from}`]),
		...(to === undefined ? [] : [`${name}:<=${to}`])
	];
	return [...(range.length > 0 ? [range] : []), ...values.map((value) => [`${name}:${value}`])];
}

/** A tag as `card_tag` values, one for each way to pick its parameters: `chaos-bag-add-curse{value:2}`. */
function cardTagValues({ id, parameters }: WantedTag): string[] {
	const picks = parameters.reduce<string[][]>(
		(before, wanted) => before.flatMap((pick) => waysToAsk(wanted).map((way) => [...pick, ...way])),
		[[]]
	);
	return picks.map((pick) => (pick.length === 0 ? id : `${id}{${pick.join(',')}}`));
}

const anyOf = (values: string[], operator: '??' | '!??' = '??'): string =>
	`ct ${operator} [${values.map((value) => JSON.stringify(value)).join(', ')}]`;

/** The conditions as a query for `searchCards`. A group without tags asks nothing. */
export function queryOf({ fits, groups }: TagConditions): string {
	const asked = groups
		.filter(({ tags }) => tags.length > 0)
		.map(({ wanted, tags }) => {
			const values = tags.map(cardTagValues);
			if (wanted === 'all') return `(${values.map((each) => anyOf(each)).join(' & ')})`;
			return anyOf(values.flat(), wanted === 'any' ? '??' : '!??');
		});
	return asked.join(fits === 'every' ? ' & ' : ' | ');
}

export const hasTags = ({ groups }: TagConditions): boolean =>
	groups.some(({ tags }) => tags.length > 0);

function rangeName({ from, to }: WantedParameter): string[] {
	if (from === undefined && to === undefined) return [];
	if (from === to) return [String(from)];
	if (to === undefined) return [`≥ ${from}`];
	return [from === undefined ? `≤ ${to}` : `${from} - ${to}`];
}

/** What a chip shows of the parameters. */
export const parameterPills = ({ parameters }: WantedTag): { key: string; value: string }[] =>
	parameters.map((wanted) => ({
		key: wanted.name,
		value: [...rangeName(wanted), ...wanted.values.map(valueName)].join(', ')
	}));
