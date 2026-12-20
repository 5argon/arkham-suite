import { parameterValues } from '@5argon/arkham-life-ui/buildql';
import { placeOfTag, tagTypes, type TagGroupId, type TagType } from '@5argon/arkham-tags';
import { cardsWith, tagsOn } from '$lib/tag-cards';
import { countOf, prefixOf, tagsOfPrefix } from '$lib/tag-explorer';

/** How the tags of a prefix are laid out to be learned: the ones that start the same together. */

/** A prefix within the prefix, like `deck-draw-` in `deck-`. */
export interface LongerPrefix {
	prefix: string;
	tags: TagType[];
}
export interface TagLayout {
	/** The tags in no longer prefix. */
	single: TagType[];
	longerPrefixes: LongerPrefix[];
}

/** Prefixes whose tags follow the order things happen in. The rest have the most used ones first. */
const IN_ORDER: ReadonlySet<TagGroupId> = new Set(['timing', 'phase', 'duration']);

/** This few tags aren't split up by longer prefixes. */
const FEW = 8;

/** The tags by the next part of their names after `start`. */
function byNextPart(start: string, tags: TagType[]): LongerPrefix[] {
	const starts = new Set(tags.map((t) => `${start}${t.slice(start.length).split('-')[0]}-`));
	return [...starts].map((prefix) => ({
		prefix,
		tags: tags.filter((t) => t.startsWith(prefix))
	}));
}

const isGroup = ({ tags }: LongerPrefix): boolean => tags.length > 2;

/** `stats-mod-boost-in-` as `stats-mod-boost-in-test-`, when all of its tags go on like that. */
function wholeStart(longer: LongerPrefix): LongerPrefix {
	const next = byNextPart(longer.prefix, longer.tags);
	return next.length === 1 ? wholeStart(next[0]) : longer;
}

/** Many tags as still longer prefixes, if that leaves none of them alone. */
function split(longer: LongerPrefix): LongerPrefix[] {
	const next = byNextPart(longer.prefix, longer.tags);
	const isSplit = longer.tags.length > FEW && next.length > 1 && next.every(isGroup);
	return isSplit ? next.map(wholeStart).flatMap(split) : [longer];
}

function longerPrefixesOf(prefix: TagGroupId, tags: TagType[]): LongerPrefix[] {
	return tags.length > FEW ? byNextPart(`${prefix}-`, tags).filter(isGroup).flatMap(split) : [];
}

/** The tags of a prefix that some card has, laid out. */
export function studyPrefix(prefix: TagGroupId): TagLayout {
	const used = tagsOfPrefix(prefix);
	const tags = IN_ORDER.has(prefix) ? used : [...used].sort((a, b) => countOf(b) - countOf(a));
	const longerPrefixes = longerPrefixesOf(prefix, tags);
	const inLonger = new Set(longerPrefixes.flatMap((f) => f.tags));
	return { longerPrefixes, single: tags.filter((t) => !inLonger.has(t)) };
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
export function parametersOf(type: TagType): TagParameter[] {
	const known = parametersByTag.get(type);
	if (known) return known;
	const all = Object.keys(placeOfTag(type).parameters).map((key) => {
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

export interface ParameterMeaning {
	text: string;
	/** Every value it has with this meaning. */
	values: string[];
	/** The tags where it means this, or their prefixes when there are many. */
	names: string[];
}

/** This many tags are named one by one. */
const FEW_TAGS = 12;

/** Every parameter by name, with each thing it can mean. */
export function parameterMeanings(
	textOf: (name: string, tag: string) => string
): { name: string; meanings: ParameterMeaning[] }[] {
	const found = new Map<string, Map<string, { values: Set<string>; tags: TagType[] }>>();
	for (const type of tagTypes.filter(countOf)) {
		for (const { name, values } of parametersOf(type)) {
			const meanings = found.get(name) ?? new Map();
			const meaning = meanings.get(textOf(name, type)) ?? { values: new Set(), tags: [] };
			for (const { value } of values) meaning.values.add(value);
			meaning.tags.push(type);
			found.set(name, meanings.set(textOf(name, type), meaning));
		}
	}
	return [...found]
		.map(([name, meanings]) => ({
			name,
			meanings: [...meanings].map(([text, { values, tags }]) => ({
				text,
				values: [...values].sort(inOrder),
				names:
					tags.length <= FEW_TAGS
						? tags
						: [...new Set(tags.map((type) => (prefixOf(type) ? `${prefixOf(type)}-` : type)))]
			}))
		}))
		.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}
