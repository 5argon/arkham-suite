import { describe, expect, it } from 'vitest';

import {
	type DetailComparison,
	queryOf,
	readConditions,
	searchHref,
	type TagConditions,
	type TagGroup,
	writeConditions
} from './tag-conditions';
import { searchCards } from './tag-search';
import { askableDetails } from './tag-study';

const tag = (id: string, ...details: [string, DetailComparison, string][]) => ({
	id,
	details: details.map(([name, comparison, value]) => ({ name, comparison, value }))
});
const group = (wanted: TagGroup['wanted'], ...tags: TagGroup['tags']): TagGroup => ({
	wanted,
	tags
});

function codes(conditions: TagConditions): Set<string> {
	const found = searchCards(queryOf(conditions));
	if ('error' in found) throw new Error(JSON.stringify(found.error));
	return new Set(found.cards.map((card) => card.code));
}
const every = (...groups: TagGroup[]) => codes({ fits: 'every', groups });
const any = (...groups: TagGroup[]) => codes({ fits: 'any', groups });

describe('the search tab', () => {
	const draw = every(group('all', tag('c-draw')));
	const evade = every(group('all', tag('c-evade')));
	const both = [...draw].filter((code) => evade.has(code));

	it('finds cards with all, any or none of the tags', () => {
		expect(both.length).toBeGreaterThan(0);
		expect(every(group('all', tag('c-draw'), tag('c-evade')))).toEqual(new Set(both));
		expect(every(group('any', tag('c-draw'), tag('c-evade')))).toEqual(
			new Set([...draw, ...evade])
		);
		const neither = every(group('none', tag('c-draw'), tag('c-evade')));
		expect([...neither].some((code) => draw.has(code) || evade.has(code))).toBe(false);
	});

	it('joins groups, so a card fits every one or any one', () => {
		const onlyDraw = every(group('all', tag('c-draw')), group('none', tag('c-evade')));
		expect(onlyDraw.size).toBe(draw.size - both.length);
		expect(any(group('all', tag('c-draw')), group('all', tag('c-evade')))).toEqual(
			new Set([...draw, ...evade])
		);
		// A group still without tags changes nothing.
		expect(every(group('all', tag('c-draw')), group('any'))).toEqual(draw);
	});

	it('asks the details of a tag', () => {
		const curse = (...details: [string, DetailComparison, string][]) =>
			every(group('all', tag('chaos-bag-add-curse', ...details)));
		expect(curse(['value', '=', '2'])).toContain('07023');
		expect(curse(['value', '!', '2'])).not.toContain('07023');
		expect(curse(['value', '>=', '2'])).toContain('07023');
		expect(curse(['value', '<=', '1'])).not.toContain('07023');
	});

	it('offers the details a tag has on cards, with their values', () => {
		expect(askableDetails('chaos-bag-add-curse')).toContainEqual({
			name: 'comparison',
			kind: 'word',
			values: ['max']
		});
		const value = askableDetails('chaos-bag-add-curse').find(({ name }) => name === 'value');
		expect(value?.kind).toBe('number');
		expect(value?.values).toContain('2');
	});

	it('keeps the search in the address', () => {
		const conditions: TagConditions = {
			fits: 'any',
			groups: [
				group('all', tag('c-draw'), tag('chaos-bag-add-curse', ['value', '>=', '2'])),
				group('none', tag('c-bless')),
				group('any')
			]
		};
		expect(readConditions(writeConditions(conditions))).toEqual(conditions);
		expect(writeConditions(readConditions(null))).toBe('');
		// A tag that no longer exists, and a detail the tag doesn't have.
		expect(readConditions('all:gone-tag,c-draw,chaos-bag-add-curse(nope=1)')).toEqual({
			fits: 'every',
			groups: [group('all', tag('c-draw'), tag('chaos-bag-add-curse'))]
		});
	});

	it('opens with a tag and the details it was narrowed to', () => {
		const href = searchHref('chaos-bag-add-curse', { value: 2 }, { comparison: 'max' });
		const conditions = readConditions(new URL(href, 'https://a.b').searchParams.get('tags'));
		expect(conditions.groups).toEqual([
			group('all', tag('chaos-bag-add-curse', ['value', '=', '2'], ['comparison', '!', 'max']))
		]);
	});
});
