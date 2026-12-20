import {
	placeOfTag,
	tagTopics,
	type TagGroupId,
	type TagType,
	type TopicId
} from '@5argon/arkham-tags';
import { countOf } from '$lib/tag-browser';

/** How a group's tags are laid out to be learned: the ones that repeat a pattern together. */

/** Tags whose names differ in two parts, `cost-action-` or `cost-free-` with `exhaust-self`. */
export interface TagTable {
	/** What the names in each column start with. */
	columns: string[];
	/** What they end with, and the tag in each column that exists. */
	rows: { ending: string; tags: (TagType | undefined)[] }[];
}
/** Tags whose names start the same. */
export interface TagFamily {
	prefix: string;
	tags: TagType[];
}
export interface StudyGroup {
	id: TagGroupId;
	tables: TagTable[];
	/** The tags of no table and no family. */
	single: TagType[];
	families: TagFamily[];
}

const TABLES: Partial<Record<TagGroupId, string[][]>> = {
	cost: [['cost-action-', 'cost-free-', 'cost-reaction-']],
	'stats-mod': [
		['stats-mod-boost-in-test-', 'stats-mod-boost-passive-', 'stats-mod-boost-lasting-']
	],
	chaos: [['chaos-bag-add-', 'chaos-bag-remove-', 'chaos-seal-token-', 'chaos-reveal-token-']],
	uses: [['uses-starting-', 'uses-support-']],
	heal: [['heal-damage-', 'heal-horror-']]
};

/** Groups whose tags follow the order things happen in. The rest have the most used ones first. */
const IN_ORDER: ReadonlySet<TagGroupId> = new Set(['timing', 'phase', 'duration']);

/** A group this small needs no families. */
const FEW = 8;

function tableOf(columns: string[], tags: TagType[]): TagTable {
	const endings = columns.flatMap((c) =>
		tags.filter((t) => t.startsWith(c)).map((t) => t.slice(c.length))
	);
	const rows = [...new Set(endings)].map((ending) => ({
		ending,
		tags: columns.map((c) => tags.find((t) => t === c + ending))
	}));
	// The endings that most columns have first.
	const filled = (row: TagTable['rows'][number]) => row.tags.filter(Boolean).length;
	return { columns, rows: rows.sort((a, b) => filled(b) - filled(a)) };
}

function familiesOf(group: TagGroupId, tags: TagType[]): TagFamily[] {
	if (tags.length <= FEW) return [];
	const prefixes = new Set(tags.map((t) => `${group}-${t.slice(group.length + 1).split('-')[0]}-`));
	return [...prefixes]
		.map((prefix) => ({ prefix, tags: tags.filter((t) => t.startsWith(prefix)) }))
		.filter((f) => f.tags.length > 2);
}

/** The groups of a topic with the tags that some card has. */
export function studyGroups(topic: TopicId): StudyGroup[] {
	return Object.entries(tagTopics[topic]).map(([group, specs]) => {
		const id = group as TagGroupId;
		const used = (Object.keys(specs) as TagType[]).filter(countOf);
		const tags = IN_ORDER.has(id) ? used : used.sort((a, b) => countOf(b) - countOf(a));
		const tables = (TABLES[id] ?? []).map((columns) => tableOf(columns, tags));
		const inTable = new Set(tables.flatMap((t) => t.rows.flatMap((r) => r.tags)));
		const rest = tags.filter((t) => !inTable.has(t));
		const families = familiesOf(id, rest);
		const inFamily = new Set(families.flatMap((f) => f.tags));
		return { id, tables, families, single: rest.filter((t) => !inFamily.has(t)) };
	});
}

/** The details a tag takes, as a search asks them: `value`, and what it can be. */
export const detailsOf = (type: TagType): { name: string; holds: string }[] =>
	Object.entries(placeOfTag(type).details).map(([name, spec]) => ({
		name: name.replace(/\?$/, ''),
		holds: typeof spec === 'string' ? spec : spec.join(', ')
	}));
