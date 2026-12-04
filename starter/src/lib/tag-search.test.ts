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

	it('finds every card that gives Old Shotgun ammo', () => {
		// Old Shotgun: "Uses (0 ammo). While playing an event, treat Old Shotgun's uses value as 2." An
		// event playing it (an asset that is an Item, Weapon or Firearm, or any card) makes it enter play
		// with 2. Then a card placing ammo on it; one replenishing only during an event (Swift Reload).
		const plays = [
			'play-area-play-from-hand',
			'play-area-into-play-from-hand',
			'play-area-into-play-from-deck',
			'play-area-into-play-from-discard',
			'play-area-play-from-other-zone',
			'play-area-play-ignoring-cost'
		];
		const anyAsset =
			'cardType:!event,cardType:!skill,cls:,level:,keyword:,self:!true,named:!true,later:!true';
		const playsIt = plays.flatMap((tag) =>
			['Item', 'Weapon', 'Firearm', ''].map((trait) => `"${tag}{trait:${trait},${anyAsset}}"`)
		);
		const query =
			`t == "event" & ct ?? [${playsIt.join(', ')}]` +
			' | ct == "uses-support-ammo{double:!true,replenish:!true}"' +
			' | t == "event" & ct == "uses-support-ammo{replenish:true}"';
		const found = codes(query)
			.map((c) => `${cardByCode(c)?.name} (${c})`)
			.sort();
		// Not Contraband (02109), doubling 0 ammo, nor Ghastly Possession, replenishing outside an event;
		// not Custom Grip nor Black Market, whose plays come after the event resolves.
		expect(found).toEqual([
			'"For my next trick..." (12011)',
			'"I\'ll take that!" (09067)',
			'"You owe me one!" (05319)',
			'Cleaning Kit (10020)',
			'Cleaning Kit (10033)',
			'Contraband (51005)',
			'Custom Ammunition (04193)',
			'Custom Modifications (09023)',
			'Ever Vigilant (03023)',
			'Ever Vigilant (09039)',
			'Extra Ammunition (01526)',
			'False Surrender (10070)',
			'Hold Up (10026)',
			'Leading Lady (Enchantress) (90091)',
			'Leading Lady (Femme Fatale) (90090)',
			'Leading Lady (Final Girl) (90092)',
			'Leading Lady (Heroine) (90088)',
			'Leading Lady (Mentor) (90089)',
			'Locked and Loaded (11030)',
			'Michael McGlen (11011)',
			'One in the Chamber (09029)',
			'Prepared for the Worst (09036)',
			'Prestidigitation (12052)',
			'Primed for Action (11023)',
			'Salvage (09116)',
			'Sleight of Hand (03029)',
			'Stock Ammo Reload (60175)',
			'Swift Reload (06161)',
			'Tommy Muldoon (60151)',
			'Untimely Transaction (08051)',
			'Venturer (04018)'
		]);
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
