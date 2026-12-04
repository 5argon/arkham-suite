import { describe, expect, it } from 'vitest';
import { CompoundTagType } from '@5argon/arkham-tags';
import { cardByCode, tagRepo } from './tag-browser';
import {
	askedTags,
	readCardTag,
	searchCards,
	searchedCards,
	withoutTag,
	withTag
} from './tag-search';

/** A card by its first printing, which its reprints are duplicates of. */
const identity = (code: string): string => cardByCode(code)?.duplicateOf ?? code;

const codes = (query: string): string[] => {
	const found = searchCards(query);
	if ('error' in found) throw new Error(JSON.stringify(found.error));
	return found.cards.map((c) => c.code);
};

describe('tag search', () => {
	it('looks through every tagged card once', () => {
		const searched = searchedCards().map((c) => identity(c.code));
		expect(new Set(searched).size).toBe(searched.length);
		const missing = tagRepo.cards
			.filter((c) => c.tags.length > 0 && !searched.includes(identity(c.code)))
			.map((c) => c.code);
		expect(missing).toEqual([]);
	});

	it('finds the cards of a tag or compound, by either name of the field', () => {
		// The cards in the compound, and the cards that bring one bonded to them.
		const inCompound = new Set(
			tagRepo.cardsByCompoundTag('c-draw' as CompoundTagType).map((c) => c.code)
		);
		const compound = [
			...new Set(
				searchedCards()
					.filter((c) =>
						[c.code, ...(c.bondedCardsCardCodes ?? [])].some((code) => inCompound.has(code))
					)
					.map((c) => identity(c.code))
			)
		];
		expect(codes('ct == "c-draw"').map(identity).sort()).toEqual(compound.sort());
		expect(codes('card_tag ?? ["c-draw"]').map(identity).sort()).toEqual(compound.sort());
		expect(codes('ct !== "c-draw"').map(identity)).not.toContain(compound[0]);
	});

	it('asks the details of a tag', () => {
		expect(codes('ct == "chaos-bag-add-curse{value:2}"')).toContain('07023');
		expect(codes('ct == "chaos-bag-add-curse{value:!2}"')).not.toContain('07023');
		expect(codes('ct == "clue-place-your-location{value:1,fromBank:!true}"')).toContain('03150');
		// Ríastrad adds up to 3; Tempt Fate adds 3.
		const upTo = codes('ct == "chaos-bag-add-curse{comparison:max,value:>=2}"');
		expect(upTo).toContain('07193');
		expect(upTo).not.toContain('07037');
		expect(codes('ct == "chaos-bag-add-curse{value:<3}"')).not.toContain('07193');
		expect(readCardTag('chaos-bag-add-curse{comparison:max,value:>=2}').details).toEqual([
			{ key: 'comparison', value: 'max' },
			{ key: 'value', value: '≥ 2' }
		]);
	});

	it('counts what a bonded card does on the card that brings it', () => {
		const found = codes('ct == "chaos-resolve-additional{token:elder-sign}"');
		expect(found).toContain('10038');
		expect(found).toContain('10039');
	});

	it('counts what an upgrade of a customizable card does', () => {
		expect(codes('ct == "tank-redirect-damage-horror"')).toContain('09021');
	});

	it('joins tags with the other fields', () => {
		const roland = codes('ia = "01001" & ct == "c-draw"');
		expect(roland.length).toBeGreaterThan(0);
		expect(roland.every((code) => codes('ct == "c-draw"').includes(code))).toBe(true);
		// Deep Knowledge and Faustian Bargain.
		expect(codes('t == "event" & ct == "chaos-bag-add-curse{value:2}"')).toEqual([
			'07023',
			'07028'
		]);
	});

	it('works numbers out the way arkham.build does', () => {
		// Hired Muscle: 4 for 1. Beat Cop: 4 for 4. Guiding Spirit has no health, so no sum: 3 sanity for 1.
		const value = codes('t == "asset" & tr == "ally" & co >= 0 & hp + sa >= co * 2').map(identity);
		expect(value).toContain('02027');
		expect(value).not.toContain('01018');
		expect(value).not.toContain('05236');
		expect(codes('tr == "ally" & co >= 0 & (hp = null & sa >= co * 2)')).toEqual(['05236']);
		// * before +, and a group first.
		expect(codes('tr == "ally" & co = 1 & hp + sa * 0 >= 4')).toEqual(
			codes('tr == "ally" & co = 1 & hp >= 4')
		);
		expect(codes('(co + 1) * 2 = 4 & t == "event" & ct == "c-draw"')).toEqual(
			codes('co = 1 & t == "event" & ct == "c-draw"')
		);
	});

	it('says what is wrong with a query', () => {
		expect(searchCards('ct ==')).toEqual({ error: { kind: 'end' } });
		expect(searchCards('ct == "c-draw" & )')).toEqual({ error: { kind: 'unexpected', text: ')' } });
		expect(searchCards('ct == "c-draw" & in_deck >= 1')).toEqual({
			error: { kind: 'unread', fields: ['in_deck'] }
		});
		expect(searchCards('')).toHaveProperty('cards');
	});

	it('adds and removes tags in the text of a query', () => {
		expect(withTag('', 'c-draw')).toBe('ct == "c-draw"');
		expect(withTag('t == "event" | t == "skill"', 'c-draw')).toBe(
			'(t == "event" | t == "skill") & ct == "c-draw"'
		);
		expect(withTag('t == "event"', 'c-draw', true)).toBe('t == "event" & ct !== "c-draw"');

		const query = 'ia = "01001" & ct ?? ["c-draw", "c-seal"] & ct !== "c-bless"';
		expect(askedTags(query)).toEqual([
			{ value: 'c-draw', without: false },
			{ value: 'c-seal', without: false },
			{ value: 'c-bless', without: true }
		]);
		expect(withoutTag(query, { value: 'c-seal', without: false })).toBe(
			'ia = "01001" & ct ?? ["c-draw"] & ct !== "c-bless"'
		);
		expect(withoutTag(query, { value: 'c-bless', without: true })).toBe(
			'ia = "01001" & ct ?? ["c-draw", "c-seal"]'
		);
		expect(withoutTag('ct == "c-draw" & t == "event"', { value: 'c-draw', without: false })).toBe(
			't == "event"'
		);
		expect(withoutTag('t == "event" | (ct == "c-draw")', { value: 'c-draw', without: false })).toBe(
			't == "event"'
		);
	});
});
