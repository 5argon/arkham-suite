import { parameterValues } from '@5argon/arkham-life-ui/buildql';
import {
	compoundTags,
	innerPrefixes,
	innerPrefixOf,
	placeOfBaseTag,
	type TagPrefix,
	type BaseTagType,
	type CategoryId,
	type CompoundTagType
} from '@5argon/arkham-tags';
import { cardsWith, tagsOn } from '$lib/tag-cards';
import { categories, tagsOfPrefix } from '$lib/tag-explorer';

/** How the tags of a prefix are laid out to be learned: the ones that start the same together. */

/** An inner prefix of the tags package, like `deck-draw-` in `deck-`, with its tags. */
export interface LongerPrefix {
	prefix: string;
	tags: BaseTagType[];
}
export interface TagLayout {
	/** The tags in no inner prefix. */
	single: BaseTagType[];
	longerPrefixes: LongerPrefix[];
}

/** Prefixes whose tags follow the order things happen in. The rest are in the order of their names, which
 *  keeps the ones that go on with the same word together (`stats-mod-pump-`). */
const IN_ORDER: ReadonlySet<TagPrefix> = new Set(['timing', 'phase', 'duration']);

/** The tags of a prefix that some card has, laid out by the inner prefixes the tags package declares. Those
 *  of an inner prefix are in the order the tags package declares them, which puts the ones learned together
 *  side by side (`chaos-bag-add-bless`, `chaos-bag-remove-bless`). */
export function studyPrefix(prefix: TagPrefix): TagLayout {
	const used = tagsOfPrefix(prefix);
	const tags = IN_ORDER.has(prefix) ? used : [...used].sort((a, b) => a.localeCompare(b, 'en'));
	const inner: readonly string[] = innerPrefixes[prefix as keyof typeof innerPrefixes] ?? [];
	const longerPrefixes = inner
		.map((start) => ({ prefix: `${start}-`, tags: used.filter((t) => innerPrefixOf(t) === start) }))
		.filter(({ tags }) => tags.length > 0);
	return { longerPrefixes, single: tags.filter((t) => innerPrefixOf(t) === undefined) };
}

/** A category as the cheat sheet shows it: its compound tags, then its prefixes, then the tags in none. */
export interface SheetCategory {
	id: CategoryId;
	compounds: CompoundTagType[];
	/** Each prefix with `start` its name (`cost-`), its own tags, then its inner prefixes. */
	prefixes: { start: string; single: BaseTagType[]; longer: LongerPrefix[] }[];
	alone: BaseTagType[];
}

let sheet: SheetCategory[] | undefined;
let order: string[] | undefined;

/** Every category as the cheat sheet shows it. */
export function cheatSheet(): SheetCategory[] {
	sheet ??= categories.map(({ id, prefixes, alone }) => ({
		id,
		compounds: compoundTags.filter((c) => c.category === id).map((c) => c.type),
		prefixes: prefixes.map((prefix) => {
			const { single, longerPrefixes } = studyPrefix(prefix);
			return { start: `${prefix}-`, single, longer: longerPrefixes };
		}),
		alone
	}));
	return sheet;
}

/**
 * The tags and compound tags before and after this one, in the order of the cheat sheet. Null at either
 * end, and for a tag the cheat sheet doesn't show.
 */
export function sheetNeighbors(type: string): { prev: string | null; next: string | null } {
	order ??= cheatSheet().flatMap(({ compounds, prefixes, alone }) => [
		...compounds,
		...prefixes.flatMap(({ single, longer }) => [...single, ...longer.flatMap(({ tags }) => tags)]),
		...alone
	]);
	const at = order.indexOf(type);
	if (at < 0) return { prev: null, next: null };
	return { prev: order[at - 1] ?? null, next: order[at + 1] ?? null };
}

/** A value that a parameter has on some card, as a search asks it: empty when a card leaves it out. */
export interface ParameterValue {
	value: string;
	/** How many cards have it. */
	cards: number;
}

export interface TagParameter {
	name: string;
	values: ParameterValue[];
}

const inOrder = (a: string, b: string): number =>
	Number(a === '') - Number(b === '') || a.localeCompare(b, 'en', { numeric: true });

const parametersByTag = new Map<string, TagParameter[]>();

/** The parameters of a tag that some card gives, with every value that they have on cards. */
export function parametersOf(type: BaseTagType): TagParameter[] {
	const known = parametersByTag.get(type);
	if (known) return known;
	const all = Object.keys(placeOfBaseTag(type).parameters).map((key) => {
		const name = key.replace(/\?$/, '');
		const counts = new Map<string, number>();
		for (const card of cardsWith(type)) {
			const tags = tagsOn(card).filter((tag) => tag.type === type);
			for (const value of new Set(tags.flatMap((tag) => parameterValues(tag[name])))) {
				counts.set(value, (counts.get(value) ?? 0) + 1);
			}
		}
		const values = [...counts].map(([value, cards]) => ({ value, cards }));
		return { name, values: values.sort((a, b) => inOrder(a.value, b.value)) };
	});
	const parameters = all.filter(({ values }) => values.some(({ value }) => value !== ''));
	parametersByTag.set(type, parameters);
	return parameters;
}
