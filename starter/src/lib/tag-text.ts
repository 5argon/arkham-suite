import type { CardTextHtml } from '@5argon/arkham-life-ui';
import { parseArkhamDbCardText, parseArkhamDbText } from '@5argon/arkham-life-ui/arkham-markup';
import { markdownToTrustedHtml } from '@5argon/arkham-life-ui/markdown';
import {
	isCompoundTagType,
	isBaseTagType,
	parameterText,
	parseParameterTexts,
	parseCategoryText,
	plainText,
	tagCategories,
	type Description,
	type CategoryId,
	type CategoryTexts
} from '@5argon/arkham-tags';
import { createCardResolver } from '$lib/card-data';
import { hrefOf } from '$lib/tag-explorer';
import { cardByCode, printedText } from '$lib/tag-cards';

/**
 * The words about the tags, `tags/text/en/<category>.md`. Read as they are, so an edit shows up in the dev
 * server without building the tags.
 */
const files = import.meta.glob<string>('../../../tags/text/en/*.md', {
	query: '?raw',
	import: 'default'
});

export interface TagTexts {
	categories: CategoryTexts;
	/** What's said about a tag, a compound tag, a prefix (`cost-`) or a longer one in it (`cost-action-*`). */
	of: (name: string) => Description | undefined;
	/** What a parameter means on a tag. */
	parameter: (name: string, tag: string) => string;
	/** The tags and compounds its text names, then those whose texts name it. */
	lookAlikes: (id: string) => string[];
	/** The tags and compounds with every word of the search in their name or short description, those
	 *  with all of them in the name first. */
	search: (query: string) => string[];
}

const isId = (id: string): boolean => isBaseTagType(id) || isCompoundTagType(id);

export async function loadTagTexts(): Promise<TagTexts> {
	const fileOf = new Map(
		Object.entries(files).map(([path, load]) => [path.replace(/^.*\/|\.md$/g, ''), load])
	);
	const ids = Object.keys(tagCategories) as CategoryId[];
	const read = ids.map(async (id) => [id, parseCategoryText(await fileOf.get(id)!())]);
	const categories = Object.fromEntries(await Promise.all(read)) as CategoryTexts;
	const parameters = parseParameterTexts(await fileOf.get('parameters')!());
	const texts = new Map(ids.flatMap((id) => Object.entries(categories[id].tags)));
	const prefixes = new Map(
		ids
			.flatMap((id) => Object.entries(categories[id].prefixes))
			.map(([id, text]) => [`${id}-`, text])
	);

	const named = new Map<string, Set<string>>();
	const naming = new Map<string, Set<string>>();
	const add = (map: Map<string, Set<string>>, from: string, to: string) =>
		map.set(from, (map.get(from) ?? new Set()).add(to));
	for (const [id, { short, long }] of texts) {
		for (const [, other] of `${short} ${long}`.matchAll(/`([a-z0-9-]+)`/g)) {
			if (!isId(other) || other === id) continue;
			add(named, id, other);
			add(naming, other, id);
		}
	}

	const searched = [...texts]
		.filter(([id]) => isId(id))
		.map(([id, { short }]) => ({ id, all: `${id} ${plainText(short).toLowerCase()}` }));
	return {
		categories,
		of: (name) => texts.get(name) ?? prefixes.get(name),
		parameter: (name, tag) => parameterText(parameters, name, tag) ?? '',
		lookAlikes: (id) => [...new Set([...(named.get(id) ?? []), ...(naming.get(id) ?? [])])],
		search: (query) => {
			const words = query.toLowerCase().split(/\s+/).filter(Boolean);
			const inAll = searched.filter(({ all }) => words.every((w) => all.includes(w)));
			const inName = (id: string) => words.every((w) => id.includes(w));
			return [
				...inAll.filter(({ id }) => inName(id)),
				...inAll.filter(({ id }) => !inName(id))
			].map(({ id }) => id);
		}
	};
}

/** A text as HTML: its card links can be hovered inside a `CardLinkArea`, and a tag it names goes to that
 *  tag's page. */
export function tagTextHtml(markdown: string): string {
	const linked = markdown.replace(/`([a-z0-9-]+)`/g, (code, id: string) =>
		isId(id) ? `<a href="${hrefOf(id)}" data-tag="${id}"><code>${id}</code></a>` : code
	);
	const icons = linked.replace(/\[\[[^\]]+\]\]|\[[a-z_]+\](?!\()/g, (markup) =>
		parseArkhamDbText(markup)
	);
	return markdownToTrustedHtml(icons, createCardResolver());
}

/** The text of an upgrade on a customizable card's upgrade sheet, as HTML. */
export const upgradeTextHtml = (text: string): string => parseArkhamDbCardText(text);

/** A card's traits and text, shown when hovering its link. */
export function tagCardText(code: string): CardTextHtml | undefined {
	const text = printedText(code);
	const traits = cardByCode(code)
		?.traits?.filter(Boolean)
		.map((t) => `${t}.`)
		.join(' ');
	if (!text && !traits) return undefined;
	return {
		front: { traits: traits || undefined, text: text ? parseArkhamDbCardText(text) : undefined }
	};
}
