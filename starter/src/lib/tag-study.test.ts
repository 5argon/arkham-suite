import { describe, expect, it } from 'vitest';
import { compoundTags, tagTopics, tagTypes, type TopicId } from '@5argon/arkham-tags';
import { countOf } from './tag-browser';
import { studyGroups } from './tag-study';
import { loadTagTexts, tagTextHtml } from './tag-text';

const topics = Object.keys(tagTopics) as TopicId[];

describe('the pages to learn the tags', () => {
	it('show every tag that some card has, once', () => {
		const shown = topics.flatMap((topic) =>
			studyGroups(topic).flatMap((g) => [
				...g.single,
				...g.families.flatMap((f) => f.tags),
				...g.tables.flatMap((t) => t.rows.flatMap((r) => r.tags.filter((tag) => tag !== undefined)))
			])
		);
		expect([...shown].sort()).toEqual(tagTypes.filter(countOf).sort());
	});

	it('have tags in every column of a table', () => {
		for (const { columns, rows } of topics.flatMap(studyGroups).flatMap((g) => g.tables)) {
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
			/<a href="[^"]+\/tag\/cost-discount"><code>cost-discount<\/code><\/a>.*data-card-code="01086".*<code>cost-\*<\/code>/
		);
	});
});
