import { describe, expect, it } from 'vitest';
import type { CardCode } from '@5argon/arkham-kohaku';
import { getAllCards } from '$lib/card-data';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import { decksWith } from '$lib/campaign/decks/card-views';
import { deckCareerAccumulator, type DeckInput } from '$lib/campaign/decks/deck-career';
import { parseDeckVersions } from '$lib/campaign/decks/deck-versions';
import { isExceptional, worksWithBless } from './card-filters';
import {
	anyForm,
	cardForms,
	countTaboo,
	heldAs,
	unlockedAnyOf,
	upgradesOfForms
} from './card-forms';
import { heldAsLatestTaboo, tabooFields } from './taboo';

const byCode = (code: string) => getAllCards().find((c) => c.code === code)!;
// .35 Winchester: on every list from the third, written in other quotes from the eighth.
const WINCHESTER = '06195' as CardCode;
// Wither: only on the latest list.
const WITHER = '05157' as CardCode;
// Power Word: a customizable card whose taboo entry changed on the latest list.
const CHANGED_LAST = '09081' as CardCode;

describe('the taboo version a deck holds', () => {
	it("is the latest when the deck's list changed the card the same way", () => {
		expect(heldAsLatestTaboo(WINCHESTER, 3)).toBe(true);
		expect(heldAsLatestTaboo(WINCHESTER, 10)).toBe(true);
		expect(heldAsLatestTaboo(WITHER, 10)).toBe(true);
	});

	it('is printed without a list, with a list that left the card alone, or one changed since', () => {
		expect(heldAsLatestTaboo(WINCHESTER, null)).toBe(false);
		expect(heldAsLatestTaboo(WINCHESTER, 1)).toBe(false);
		expect(heldAsLatestTaboo(WITHER, 9)).toBe(false);
		// The eighth and ninth lists differ only by a space; the latest changes the number.
		expect(heldAsLatestTaboo(CHANGED_LAST, 8)).toBe(false);
		expect(heldAsLatestTaboo(CHANGED_LAST, 10)).toBe(true);
	});
});

describe("the taboo version's fields", () => {
	it('takes Exceptional and the deck limit, never the level', () => {
		// Key of Ys gains Exceptional on the latest list.
		expect(tabooFields('03315' as CardCode)).toEqual({ exceptional: true });
		// Flurry of Blows only costs 2 experience less to buy: still a level 5 card.
		expect(tabooFields('10037' as CardCode)).toBeNull();
		const keyOfYs = byCode('03315');
		try {
			countTaboo('taboo');
			expect(cardForms(keyOfYs).map((f) => isExceptional(f.card))).toEqual([true]);
			countTaboo('both');
			expect(cardForms(keyOfYs).map((f) => isExceptional(f.card))).toEqual([false, true]);
			countTaboo('taboo');
			expect(cardForms(byCode('10037')).map((f) => f.card.xp)).toEqual([5]);
		} finally {
			countTaboo('regular');
		}
	});
});

describe('the versions counted', () => {
	it("puts the taboo version in the printed one's place, or beside it", () => {
		const wither = byCode(WITHER);
		try {
			countTaboo('taboo');
			expect(cardForms(wither).length).toBe(1);
			expect(anyForm(worksWithBless)(wither)).toBe(true);
			countTaboo('both');
			expect(cardForms(wither).length).toBe(2);
		} finally {
			countTaboo('regular');
		}
	});

	it('takes the decks holding each version only when the decks are respected', () => {
		const wither = byCode(WITHER);
		try {
			countTaboo('both');
			const [printed, tabooed] = cardForms(wither).map((f) => f.card);
			expect(upgradesOfForms([tabooed])).toBe('any');
			countTaboo('both', true);
			const [p, t] = cardForms(wither).map((f) => f.card);
			expect(upgradesOfForms([t])).toEqual(heldAs('taboo'));
			expect(upgradesOfForms([p])).toEqual(heldAs('regular'));
			expect(upgradesOfForms([p, t])).toBe('any');
			expect(printed).toBe(p);
			// Regular only, strictly respected: a deck holding the taboo version doesn't count.
			countTaboo('regular', true);
			expect(upgradesOfForms([cardForms(wither)[0].card])).toEqual(heldAs('regular'));
		} finally {
			countTaboo('regular');
		}
	});

	it('counts each deck once, by an option it unlocked or by the version it holds', () => {
		const plain = { decks: 5, taboo: { decks: 2 } };
		expect(decksWith(plain, heldAs('taboo'))).toBe(2);
		expect(decksWith(plain, heldAs('regular'))).toBe(3);
		const customizable = {
			decks: 4,
			unlocked: { '': 1, '1': 3 },
			taboo: { decks: 2, unlocked: { '1': 2 } }
		};
		expect(decksWith(customizable, unlockedAnyOf([1]))).toBe(3);
		expect(decksWith(customizable, heldAs('taboo'))).toBe(2);
		expect(decksWith(customizable, heldAs('regular'))).toBe(2);
	});
});

describe('the deck scan', () => {
	const deck = (id: string, tabooId: number | null): DeckInput => ({
		id,
		owner: null,
		campaignId: `c-${id}`,
		source: 'campaign',
		investigator: {
			investigatorCode: '05001',
			alternateFrontCode: null,
			alternateBackCode: null,
			factionSelected: null,
			faction1: null,
			faction2: null,
			optionSelected: null,
			deckSizeSelected: null
		},
		versions: parseDeckVersions({
			versions: [
				{
					sequenceIndex: 0,
					ahdbJson: JSON.stringify({ slots: { [WITHER]: 2 }, taboo_id: tabooId })
				}
			]
		})
	});

	it('records which decks hold a card as the latest taboo list has it', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', 10));
		acc.add(deck('b', 9));
		acc.add(deck('c', null));
		const { decks, cardStats } = acc.result();
		const wither = canonCardCode(WITHER);
		expect(decks.find((d) => d.id === 'a')?.tabooHeld).toEqual([wither]);
		expect(decks.find((d) => d.id === 'b')?.tabooHeld).toBeUndefined();
		expect(cardStats[wither]).toMatchObject({ decks: 3, taboo: { decks: 1 } });
	});
});
