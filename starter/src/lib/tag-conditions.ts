import { isCompoundTagType, isTagType } from '@5argon/arkham-tags';

import { tabHref } from '$lib/tag-explorer';
import { askableDetails } from '$lib/tag-study';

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
	details: WantedDetail[];
}

export interface WantedDetail {
	name: string;
	comparison: DetailComparison;
	value: string;
}

/** Equal, anything but, at least, at most. */
export type DetailComparison = '=' | '!' | '>=' | '<=';

export const noConditions = (): TagConditions => ({
	fits: 'every',
	groups: [{ wanted: 'all', tags: [] }]
});

const PARAM = 'tags';

const writeTag = ({ id, details }: WantedTag): string =>
	details.length === 0
		? id
		: `${id}(${details.map((d) => `${d.name}${d.comparison}${d.value}`).join('|')})`;

/** For the address of the page: `all:c-draw,chaos-bag-add-curse(value>=2);none:c-bless`. */
export function writeConditions({ fits, groups }: TagConditions): string {
	if (groups.length === 1 && groups[0].tags.length === 0 && groups[0].wanted === 'all') return '';
	const written = groups.map(({ wanted, tags }) => `${wanted}:${tags.map(writeTag).join(',')}`);
	return [...(fits === 'any' ? ['or'] : []), ...written].join(';');
}

function readTag(text: string): WantedTag[] {
	const [, id = '', inside = ''] = /^([a-z0-9-]+)(?:\((.*)\))?$/.exec(text) ?? [];
	if (isCompoundTagType(id)) return [{ id, details: [] }];
	if (!isTagType(id)) return [];
	const askable = new Set(askableDetails(id).map(({ name }) => name));
	const details = inside.split('|').flatMap((detail) => {
		const [, name, comparison, value] = /^(\w+)(>=|<=|=|!)(.+)$/.exec(detail) ?? [];
		if (!askable.has(name)) return [];
		return [{ name, comparison: comparison as DetailComparison, value }];
	});
	return [{ id, details }];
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

/** The search tab with one tag in it already. */
export function searchHref(
	id: string,
	where: Record<string, unknown> = {},
	unless: Record<string, unknown> = {}
): string {
	const askable = new Set(isTagType(id) ? askableDetails(id).map(({ name }) => name) : []);
	const details = (asked: Record<string, unknown>, comparison: DetailComparison) =>
		Object.entries(asked)
			.filter(([name]) => askable.has(name))
			.map(([name, value]) => ({ name, comparison, value: String(value) }));
	const tag = { id, details: [...details(where, '='), ...details(unless, '!')] };
	const written = writeConditions({ fits: 'every', groups: [{ wanted: 'all', tags: [tag] }] });
	return `${tabHref('search')}&${new URLSearchParams({ [PARAM]: written })}`;
}

/** A tag as a `card_tag` value, with its details in braces: `chaos-bag-add-curse{value:>=2}`. */
function cardTagValue({ id, details }: WantedTag): string {
	if (details.length === 0) return id;
	const asked = details.map(
		({ name, comparison, value }) => `${name}:${comparison === '=' ? '' : comparison}${value}`
	);
	return `${id}{${asked.join(',')}}`;
}

/** The conditions as a query for `searchCards`. A group without tags asks nothing. */
export function queryOf({ fits, groups }: TagConditions): string {
	const asked = groups
		.filter(({ tags }) => tags.length > 0)
		.map(({ wanted, tags }) => {
			const values = tags.map((tag) => JSON.stringify(cardTagValue(tag)));
			if (wanted === 'all') return `(${values.map((value) => `ct == ${value}`).join(' & ')})`;
			return `ct ${wanted === 'any' ? '??' : '!??'} [${values.join(', ')}]`;
		});
	return asked.join(fits === 'every' ? ' & ' : ' | ');
}

export const hasTags = ({ groups }: TagConditions): boolean =>
	groups.some(({ tags }) => tags.length > 0);

/** The details a chip shows, with a sign on those not asked to be equal. */
export function detailPills({ details }: WantedTag): { key: string; value: string }[] {
	const signs = { '=': '', '!': '≠ ', '>=': '≥ ', '<=': '≤ ' };
	return details.map((d) => ({ key: d.name, value: `${signs[d.comparison]}${d.value}` }));
}
