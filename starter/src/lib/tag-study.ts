import { placeOfTag, type TagGroupId, type TagType } from '@5argon/arkham-tags';
import { cardsWith, tagsOn } from '$lib/tag-cards';
import { countOf, tagsOfPrefix } from '$lib/tag-explorer';

/** How the tags of a prefix are laid out to be learned: the ones that repeat a pattern together. */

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
export interface TagLayout {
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

/** Prefixes whose tags follow the order things happen in. The rest have the most used ones first. */
const IN_ORDER: ReadonlySet<TagGroupId> = new Set(['timing', 'phase', 'duration']);

/** This few tags need no families. */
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

function familiesOf(prefix: TagGroupId, tags: TagType[]): TagFamily[] {
	if (tags.length <= FEW) return [];
	const starts = new Set(tags.map((t) => `${prefix}-${t.slice(prefix.length + 1).split('-')[0]}-`));
	return [...starts]
		.map((start) => ({ prefix: start, tags: tags.filter((t) => t.startsWith(start)) }))
		.filter((f) => f.tags.length > 2);
}

/** The tags of a prefix that some card has, laid out. */
export function studyPrefix(prefix: TagGroupId): TagLayout {
	const used = tagsOfPrefix(prefix);
	const tags = IN_ORDER.has(prefix) ? used : [...used].sort((a, b) => countOf(b) - countOf(a));
	const tables = (TABLES[prefix] ?? []).map((columns) => tableOf(columns, tags));
	const inTable = new Set(tables.flatMap((t) => t.rows.flatMap((r) => r.tags)));
	const rest = tags.filter((t) => !inTable.has(t));
	const families = familiesOf(prefix, rest);
	const inFamily = new Set(families.flatMap((f) => f.tags));
	return { tables, families, single: rest.filter((t) => !inFamily.has(t)) };
}

/** The details a tag takes, as a search asks them: `value`, and what it can be. */
export const detailsOf = (type: TagType): { name: string; holds: string }[] =>
	Object.entries(placeOfTag(type).details).map(([name, spec]) => ({
		name: name.replace(/\?$/, ''),
		holds: typeof spec === 'string' ? spec : spec.join(', ')
	}));

/** A detail that a search can ask, with every value it has on a card. */
export interface AskableDetail {
	name: string;
	/** `yes` is there or not, and `number` can be compared. */
	kind: 'yes' | 'number' | 'word';
	values: string[];
}

/** The details of a tag that a search can ask. One holding a list or a range can't be. */
export function askableDetails(type: TagType): AskableDetail[] {
	const tags = cardsWith(type).flatMap((card) => tagsOn(card).filter((tag) => tag.type === type));
	return detailsOf(type).flatMap(({ name }) => {
		const found = [...new Set(tags.map((tag) => tag[name]))].filter((v) =>
			['string', 'number', 'boolean'].includes(typeof v)
		);
		if (found.length === 0) return [];
		const kind = found.some((v) => typeof v === 'boolean')
			? 'yes'
			: found.some((v) => typeof v === 'number')
				? 'number'
				: 'word';
		const values = found.map(String).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
		return [{ name, kind, values }];
	});
}
