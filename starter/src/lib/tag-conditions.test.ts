import { describe, expect, it } from 'vitest';

import {
	queryOf,
	readConditions,
	searchHref,
	type TagConditions,
	type TagGroup,
	type WantedParameter,
	writeConditions
} from './tag-conditions';
import { cardsWith } from './tag-cards';
import { cardsWhere, formatArgValue } from './tag-explorer';
import { searchCards } from './tag-search';
import { parametersOf } from './tag-study';

type Asked = Partial<WantedParameter>;
const tag = (id: string, parameters: Record<string, Asked> = {}) => ({
	id,
	parameters: Object.entries(parameters).map(([name, asked]) => ({ name, values: [], ...asked }))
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

	const boost = 'stats-mod-boost-in-test-combat';
	const boosts = (parameters: Record<string, Asked>) =>
		every(group('all', tag(boost, parameters))).size;

	it('asks a number from one to another, and the cards without a fixed one', () => {
		const cards = new Map(
			parametersOf(boost)
				.find(({ name }) => name === 'value')!
				.values.map((v) => [v.value, v.cards])
		);
		const highest = Math.max(...[...cards.keys()].map(Number).filter(Number.isFinite));
		expect(boosts({ value: { from: highest } })).toBe(cards.get(String(highest)));
		expect(boosts({ value: { from: 2, to: 2 } })).toBe(cards.get('2'));
		expect(boosts({ value: { values: ['dynamic'] } })).toBe(cards.get('dynamic'));
		expect(boosts({ value: { from: 1 } })).toBeLessThan(cardsWith(boost).length);
		expect(boosts({ value: { from: 1, values: ['dynamic'] } })).toBe(cardsWith(boost).length);
	});

	it('asks one of some words, a card that leaves the parameter out, and several parameters', () => {
		const fight = boosts({ action: { values: ['fight'] } });
		const none = boosts({ action: { values: [''] } });
		expect(fight).toBeGreaterThan(0);
		expect(none).toBeGreaterThan(0);
		expect(boosts({ action: { values: ['fight', ''] } })).toBeGreaterThan(Math.max(fight, none));
		const strong = boosts({ action: { values: ['fight'] }, value: { from: 5 } });
		expect(strong).toBeGreaterThan(0);
		expect(strong).toBeLessThan(fight);
	});

	it('asks a parameter that holds several words for any of them, a page for all of them', () => {
		const reveal = 'chaos-reveal-token';
		const find = (...values: string[]) => every(group('all', tag(reveal, { token: { values } })));
		const [skull, tablet] = [find('skull'), find('tablet')];
		expect(find('skull', 'tablet')).toEqual(new Set([...skull, ...tablet]));
		const withBoth = cardsWhere(reveal, { token: ['skull', 'tablet'] }).map(({ code }) => code);
		expect(withBoth.length).toBeGreaterThan(0);
		expect(new Set(withBoth)).toEqual(new Set([...skull].filter((code) => tablet.has(code))));
		// One tag for each action instead of one with both.
		const take = (action: string | string[]) =>
			cardsWhere('action-take-immediate', { action }).map(({ code }) => code);
		const fightOrEvade = take(['fight', 'evade']);
		expect(fightOrEvade.length).toBeGreaterThan(0);
		expect(fightOrEvade).toEqual(take('fight').filter((code) => take('evade').includes(code)));
	});

	it('finds as many cards for a value as the number beside it says, whatever it holds', () => {
		for (const type of [
			'deck-search-you',
			'cost-alternate-payment',
			'cost-discard-card'
		] as const) {
			for (const { name, values } of parametersOf(type)) {
				for (const { value, cards } of values) {
					const what = `${type} ${name} ${value}`;
					expect(every(group('all', tag(type, { [name]: { values: [value] } }))).size, what).toBe(
						cards
					);
					expect(cardsWhere(type, { [name]: value }), what).toHaveLength(cards);
				}
			}
		}
	});

	it('keeps the search in the address', () => {
		const conditions: TagConditions = {
			fits: 'any',
			groups: [
				group(
					'all',
					tag('c-draw'),
					tag(boost, { value: { from: 2, values: ['dynamic'] }, action: { values: ['fight', ''] } })
				),
				group('none', tag('c-bless'), tag(boost, { value: { from: 1, to: 3 } })),
				group('any')
			]
		};
		expect(readConditions(writeConditions(conditions))).toEqual(conditions);
		expect(writeConditions(readConditions(null))).toBe('');
		// A tag that no longer exists, a parameter the tag doesn't take, and a value no card has.
		expect(
			readConditions(`all:gone-tag,c-draw,${boost}(nope=1),${boost}(action=sing)`).groups
		).toEqual([group('all', tag('c-draw'), tag(boost), tag(boost))]);
	});

	it('opens with a tag and the parameters its page was narrowed to', () => {
		const open = (...args: Parameters<typeof searchHref>) =>
			readConditions(new URL(searchHref(...args), 'https://a.b').searchParams.get('tags')).groups;
		expect(open('chaos-bag-add-curse', { value: 2 })).toEqual([
			group('all', tag('chaos-bag-add-curse', { value: { from: 2, to: 2 } }))
		]);
		expect(open('chaos-bag-add-curse', {}, { comparison: 'max' })).toEqual([
			group('all', tag('chaos-bag-add-curse', { comparison: { values: [''] } }))
		]);
		expect(open('chaos-reveal-token', { token: ['skull', 'cultist'] })).toEqual([
			group(
				'all',
				tag('chaos-reveal-token', { token: { values: ['skull'] } }),
				tag('chaos-reveal-token', { token: { values: ['cultist'] } })
			)
		]);
	});

	it('takes the range a compound member asks, as the page narrowed to it does', () => {
		const move = 'location-move-investigator-self';
		const several = cardsWhere(move, { times: { from: 2 } }).map((card) => card.name);
		expect(several).toContain('Scout Ahead');
		expect(several).not.toContain('Loner');
		const open = new URL(searchHref(move, { times: { from: 2 } }), 'https://a.b');
		expect(readConditions(open.searchParams.get('tags')).groups).toEqual([
			group('all', tag(move, { times: { from: 2 } }))
		]);
		expect(formatArgValue({ from: 2 })).toBe('2 or more');
	});
});
