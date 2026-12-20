import { describe, expect, it } from 'vitest';
import { compoundTags, tagTypes } from '@5argon/arkham-tags';
import { categories, countOf } from './tag-explorer';
import { studyPrefix } from './tag-study';
import { loadTagTexts, tagTextHtml } from './tag-text';

const layouts = categories.flatMap(({ prefixes }) => prefixes).map(studyPrefix);

describe('the pages to learn the tags', () => {
	it('show every tag that some card has, once', () => {
		const shown = [
			...categories.flatMap(({ alone }) => alone),
			...layouts.flatMap((layout) => [
				...layout.single,
				...layout.families.flatMap((f) => f.tags),
				...layout.tables.flatMap((t) => t.rows.flatMap((r) => r.tags.filter((tag) => !!tag)))
			])
		];
		expect([...shown].sort()).toEqual(tagTypes.filter(countOf).sort());
	});

	it('have tags in every column of a table', () => {
		for (const { columns, rows } of layouts.flatMap((layout) => layout.tables)) {
			for (const i of columns.keys()) expect(rows.some((r) => r.tags[i])).toBe(true);
		}
	});

	it('have words for each tag and compound, and link the cards and tags in them', async () => {
		const texts = await loadTagTexts();
		const without = [...tagTypes, ...compoundTags.map((c) => c.type)].filter(
			(id) => !texts.of(id)?.short
		);
		expect(without).toEqual([]);
		expect(texts.lookAlikes('cost-discount-self')).toContain('cost-discount');
		expect(tagTextHtml('See `cost-discount`, [Knife](/card/01086) and `cost-*`.')).toMatch(
			/<a href="[^"]+\/tag\/cost-discount" data-tag="cost-discount"><code>cost-discount<\/code><\/a>.*data-card-code="01086".*<code>cost-\*<\/code>/
		);
	});
});
