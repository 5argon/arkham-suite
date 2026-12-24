import { readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';
import { compoundTags, baseTagTypes } from '@5argon/arkham-tags';
import { categories, cardsWhere, countOf, tagParameters } from './tag-explorer';
import { tagRepo } from './tag-cards';
import { sheetNeighbors, studyPrefix } from './tag-study';
import { loadTagTexts, tagCardText, tagTextHtml } from './tag-text';

const tagsOnCard = (code: string) => tagRepo.tagsOfCard(code) ?? [];

const layouts = categories.flatMap(({ prefixes }) => prefixes).map(studyPrefix);

describe('the pages to learn the tags', () => {
	it('show every tag that some card has, once', () => {
		const shown = [
			...categories.flatMap(({ alone }) => alone),
			...layouts.flatMap((layout) => [
				...layout.single,
				...layout.longerPrefixes.flatMap((p) => p.tags)
			])
		];
		expect([...shown].sort()).toEqual(baseTagTypes.filter(countOf).sort());
	});

	it('are in the order the tags package declares them, which puts the ones learned together side by side', () => {
		const { single } = studyPrefix('recursion');
		expect(single.slice(0, 3)).toEqual(['recursion-asset', 'recursion-event', 'recursion-skill']);
		const bag = studyPrefix('chaos').longerPrefixes.find(
			({ prefix }) => prefix === 'chaos-bag-'
		)!.tags;
		expect(bag.indexOf('chaos-bag-remove-bless') - bag.indexOf('chaos-bag-add-bless')).toBe(1);
	});

	it('follow the order things happen in, for timing', () => {
		const { longerPrefixes } = studyPrefix('timing');
		const phases = longerPrefixes.find(({ prefix }) => prefix === 'timing-phase-')!.tags;
		expect(phases.indexOf('timing-phase-mythos-ends')).toBeLessThan(
			phases.indexOf('timing-phase-investigation-begins')
		);
	});

	it('count a tag from an upgrade among every card with the same tag', () => {
		const extort = tagsOnCard('09059').find((tag) => tag.upgrade === 'Extort')!;
		expect(tagParameters(extort)).toEqual({});
		expect(cardsWhere(extort.type, tagParameters(extort)).length).toBe(countOf(extort.type));
	});

	it('have the icon of a free triggered ability, however the card data writes it', () => {
		expect(tagTextHtml('[free]')).toContain('icon-free');
		expect(tagTextHtml('[fast]')).toBe(tagTextHtml('[free]'));
	});

	it('walk every tag and compound tag of the cheat sheet once with the arrow keys', () => {
		let first: string = compoundTags[0].type;
		for (let prev = sheetNeighbors(first).prev; prev; prev = sheetNeighbors(prev).prev)
			first = prev;
		const walked = [first];
		for (let next = sheetNeighbors(first).next; next; next = sheetNeighbors(next).next)
			walked.push(next);
		expect(new Set(walked).size).toBe(walked.length);
		expect(compoundTags.filter((c) => !walked.includes(c.type))).toEqual([]);
		expect(walked).toContain('chaos-downside-fail');
		expect(sheetNeighbors('no-such-tag')).toEqual({ prev: null, next: null });
	});

	it('give a tag a page at /tag/<name>, which no other page at /tag/<word> takes', () => {
		const pages = readdirSync(join(process.cwd(), 'src/routes/tag'), { withFileTypes: true })
			.filter((entry) => entry.isDirectory() && !entry.name.startsWith('['))
			.map((entry) => entry.name);
		expect(pages).toContain('cheat-sheet');
		expect(pages.filter((page) => (baseTagTypes as readonly string[]).includes(page))).toEqual([]);
	});

	it('have words for each tag and compound, and link the cards and tags in them', async () => {
		const texts = await loadTagTexts();
		const without = [...baseTagTypes, ...compoundTags.map((c) => c.type)].filter(
			(id) => !texts.of(id)?.short
		);
		expect(without).toEqual([]);
		expect(texts.lookAlikes('cost-discount-self')).toContain('cost-discount');
		expect(tagTextHtml('See `cost-discount`, [Knife](/card/01086) and `cost-*`.')).toMatch(
			/<a href="\/tag\/cost-discount" data-tag="cost-discount"><code>cost-discount<\/code><\/a>.*data-card-code="01086".*<code>cost-\*<\/code>/
		);
	});

	it('shows the traits of a card with no text when hovering it', () => {
		expect(tagCardText('12087')).toEqual({
			front: { traits: 'Item. Apparel. Headwear.', text: undefined }
		});
		expect(tagCardText('01086')?.front.text).toBeTruthy();
	});
});
