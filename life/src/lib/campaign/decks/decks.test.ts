import { describe, expect, it } from 'vitest';
import { cardByCode } from '$lib/card-data';
import { Product } from '@5argon/arkham-kohaku';
import { getAllCards } from '$lib/card-data';
import type { DeckEntry, InvestigatorCareer, InvestigatorDecks } from '$lib/profile/profile-types';
import { DECK_ARCHETYPES, archetypesOf, buildableArchetypes } from './archetypes';
import { canonCardCode, canonInvestigator, investigatorIdentities } from './card-identity';
import { CARD_ROLES, cardRoleIndices, cardTags } from './card-roles';
import { basicWeaknessPool } from './card-views';
import { deckCareerAccumulator, emptyDeckTotals, type DeckInput } from './deck-career';
import { buildDeckHistory, winRate } from './deck-history';
import { parseDeckVersions } from './deck-versions';
import { investigatorRoster, playedOf } from './investigator-views';
import { SPECIALTY_INVESTIGATORS } from './specialties';

const roles = (code: string) => cardRoleIndices(code).map((i) => CARD_ROLES[i]);

describe('card identity', () => {
	it('folds every printing of a card into one', () => {
		// Emergency Cache: Core Set, Revised Core Set.
		expect(canonCardCode('01088')).toBe('01588');
		expect(canonCardCode('01588')).toBe('01588');
		// Amnesia, a basic weakness (a treachery), folds too.
		expect(canonCardCode('01096')).toBe(canonCardCode('12097'));
	});

	it('keeps different levels and different-class versions apart', () => {
		expect(canonCardCode('01088')).not.toBe(canonCardCode('02194')); // Emergency Cache (2)
		expect(canonCardCode('05186')).not.toBe(canonCardCode('05187')); // .45 Thompson (3), two classes
	});

	it('folds an investigator across reprints, parallels and second printings', () => {
		expect(canonInvestigator('01501')).toBe('01001'); // Revised Core Roland
		expect(canonInvestigator('90024')).toBe('01001'); // parallel Roland
		expect(canonInvestigator('12004')).toBe('05002'); // Joe Diamond, 2026 Core Set
		expect(canonInvestigator('11008')).toBe('11007'); // Agatha Crane's other class
	});

	it('lists each investigator once', () => {
		const names = investigatorIdentities().map((c) => c.name);
		expect(new Set(names).size).toBe(names.length);
		expect(names).toContain('Roland Banks');
	});
});

describe('card roles', () => {
	it('reads the roles of well-known cards', () => {
		expect(roles('01020')).toContain('fight'); // Machete
		expect(roles('01030')).toContain('clue'); // Magnifying Glass
		expect(roles('01088')).toEqual(['economy']); // Emergency Cache
		expect(roles('01065')).toContain('control'); // Ward of Protection
		expect(roles('01019')).toContain('survive'); // First Aid
	});

	it('knows a reprint by the printing it duplicates', () => {
		expect(roles('01520')).toEqual(roles('01020'));
	});

	it('tags themes', () => {
		expect(cardTags('01020').has('melee')).toBe(true);
		expect(cardTags('02234').has('lowMoney')).toBe(true); // Dark Horse
	});
});

describe('archetypes', () => {
	it('every emblem is a known card', () => {
		for (const a of DECK_ARCHETYPES) expect(cardByCode(a.emblem), a.id).toBeDefined();
	});

	it('meets a themed archetype at its copy threshold', () => {
		const melee = (qty: number) => [{ code: '01020', qty, type: 'asset' as const }];
		expect(archetypesOf(melee(2))).not.toContain('melee');
		expect(archetypesOf([...melee(2), { code: '01086', qty: 2, type: 'asset' }])).toContain(
			'melee'
		);
	});
});

const investigator = (code: string): DeckInput['investigator'] => ({
	investigatorCode: code,
	alternateFrontCode: null,
	alternateBackCode: null,
	factionSelected: null,
	faction1: null,
	faction2: null,
	optionSelected: null,
	deckSizeSelected: null
});

/** A deck chain from each version's slots (and the XP ArkhamDB recorded for it). */
function deck(
	id: string,
	inv: string,
	versions: { slots: Record<string, number>; xp_spent?: number | null; exile_string?: string }[],
	extra: Partial<DeckInput> = {}
): DeckInput {
	return {
		id,
		campaignId: `c-${id}`,
		standalone: false,
		investigator: investigator(inv),
		versions: parseDeckVersions({
			versions: versions.map((v, i) => ({
				sequenceIndex: i,
				ahdbJson: JSON.stringify({ name: `Deck ${id}`, ...v })
			}))
		}),
		tableInvestigators: [],
		...extra
	};
}

describe('deck career', () => {
	it('tells a purchase from an upgrade from a cut', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [
				// Machete, Emergency Cache, Guts, Beat Cop.
				{ slots: { '01020': 1, '01088': 2, '01089': 2, '01018': 2 } },
				// Emergency Cache cut; Beat Cop upgraded to Beat Cop (2).
				{ slots: { '01020': 1, '01089': 2, '01028': 2 }, xp_spent: 4 }
			])
		);
		const { cardStats, decks } = acc.result();
		expect(cardStats[canonCardCode('01088')]).toMatchObject({ decks: 1, cut: 1, bought: 0 });
		expect(cardStats[canonCardCode('01018')]).toMatchObject({ decks: 1, cut: 0 });
		expect(cardStats[canonCardCode('01028')]).toMatchObject({ decks: 1, bought: 1 });
		expect(cardStats[canonCardCode('01020')]).toMatchObject({ decks: 1, cut: 0, bought: 0 });
		expect(decks[0]).toMatchObject({ investigator: '01001', cls: 'guardian', upgrades: 1, xp: 4 });
		expect(decks[0].totals.size).toBe(5);
		expect(decks[0].totals.types).toEqual([3, 0, 2]);
	});

	it('falls back to the growth of the list when ArkhamDB recorded no XP', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [
				{ slots: { '01018': 2 } },
				{ slots: { '01028': 2 }, xp_spent: null } // two Beat Cop (2)
			])
		);
		expect(acc.result().decks[0].xp).toBe(4);
	});

	it('counts a basic weakness draw once per deck, never the random placeholder', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01000': 1 } }, { slots: { '01096': 1 } }]));
		acc.add(deck('b', '01002', [{ slots: { '01596': 1 } }]));
		const { weaknessDraws, cardStats } = acc.result();
		expect(weaknessDraws).toEqual([
			{ code: canonCardCode('01096'), decks: 2, investigators: ['01001', '01002'] }
		]);
		expect(Object.keys(cardStats)).toHaveLength(0);
	});

	it('counts a card against the decks that could include it', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01020': 1 } }])); // Roland runs Machete
		acc.add(deck('b', '01501', [{ slots: { '01588': 1 } }])); // Roland again, without it
		acc.add(deck('c', '01002', [{ slots: { '01588': 1 } }])); // Daisy cannot take Machete
		const { cardStats, investigatorDecks } = acc.result();
		expect(cardStats[canonCardCode('01020')]).toMatchObject({
			decks: 1,
			eligible: 2,
			investigators: ['01001']
		});
		expect(cardStats['01588']).toMatchObject({ decks: 2, eligible: 3 });
		// Both Roland printings are one investigator.
		expect(investigatorDecks.map((i) => i.code).sort()).toEqual(['01001', '01002']);
	});

	it('records exiles and the other investigators at the table', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [{ slots: {} }, { slots: {}, exile_string: '02115,02115' }], {
				tableInvestigators: ['01502', '90001']
			})
		);
		const r = acc.result();
		expect(r.exiled).toEqual([{ code: '02115', copies: 2 }]);
		expect(r.investigatorDecks[0].partners).toEqual([{ code: '01002', decks: 1 }]);
	});

	it('a deck recorded without a decklist still counts as a deck', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', []));
		const { decks } = acc.result();
		expect(decks).toHaveLength(1);
		expect(decks[0].totals).toEqual(emptyDeckTotals());
	});
});

describe('investigator specialties', () => {
	const specialties = (input: DeckInput) => {
		const acc = deckCareerAccumulator();
		acc.add(input);
		return acc.result().investigatorDecks[0].specialties;
	};

	it('are written for known investigators, by their canonical printing', () => {
		for (const code of SPECIALTY_INVESTIGATORS) {
			expect(cardByCode(code), code).toBeDefined();
			expect(canonInvestigator(code), code).toBe(code);
		}
	});

	it("a Dunwich investigator's off-class cards are their splash", () => {
		// Zoey Samaras with Machete (Guardian) and Shrivelling (Mystic, one of her five).
		const [splash] = specialties(deck('a', '02001', [{ slots: { '01020': 1, '01060': 1 } }]));
		expect(splash).toMatchObject({ id: 'splash', decks: 1 });
		expect(splash.cards).toEqual([{ code: canonCardCode('01060'), decks: 1 }]);
	});

	it("an investigator's second class is told by the card's class", () => {
		// Roland Banks with Machete (Guardian) and Magnifying Glass (Seeker).
		const found = specialties(deck('a', '01001', [{ slots: { '01020': 1, '01030': 1 } }]));
		expect(found).toEqual([
			{ id: 'class', cls: 'seeker', decks: 1, cards: [{ code: canonCardCode('01030'), decks: 1 }] }
		]);
	});

	it("Lily Chen's starting Discipline is the first one her deck lists", () => {
		const found = specialties(
			deck('a', '08010', [
				{ slots: {} },
				{ slots: { '08013a': 1 } },
				{ slots: { '08013a': 1, '08011a': 1 } }
			])
		);
		expect(found.find((s) => s.id === 'firstDiscipline')?.cards).toEqual([
			{ code: '08013a', decks: 1 }
		]);
		expect(
			found
				.find((s) => s.id === 'discipline')
				?.cards.map((c) => c.code)
				.sort()
		).toEqual(['08011a', '08013a']);
	});
});

describe('deck history', () => {
	const entry = (id: string, inv: string, cls: string, xp = 0): DeckEntry => ({
		id,
		campaignId: `c-${id}`,
		investigator: inv,
		cls,
		name: id,
		upgrades: 0,
		xp,
		totals: emptyDeckTotals(),
		archetypes: id === 'a' ? ['melee'] : []
	});
	const ran: InvestigatorDecks[] = [
		{
			code: '01001',
			cards: [{ code: '01020', decks: 2 }],
			bought: [],
			weaknesses: [],
			partners: [],
			classCards: { guardian: 2 },
			specialties: []
		}
	];
	const history = buildDeckHistory({
		decks: [
			entry('a', '01001', 'guardian', 10),
			entry('b', '01001', 'guardian', 5),
			entry('c', '01002', 'seeker')
		],
		investigatorDecks: ran,
		campaigns: [
			{
				id: 'c-a',
				title: 'First',
				campaignCode: 'notz',
				difficulty: 'standard',
				playerCount: 2,
				finishDate: 1,
				startDate: null,
				draft: false
			}
		],
		playDates: {
			'c-a': Date.UTC(2022, 5, 1),
			'c-b': Date.UTC(2023, 5, 1),
			'c-c': Date.UTC(2023, 6, 1)
		},
		playOutcomes: {
			'c-a': { state: 'cleared', tier: 'standard', family: 'notz' },
			'c-b': { state: 'attempted', tier: 'hard', family: 'notz' },
			'c-c': { state: null, tier: 'standard', family: 'notz' }
		},
		traumaEvents: []
	});

	it('joins each deck with its campaign, newest first', () => {
		expect(history.deckHistory.map((d) => d.id)).toEqual(['c', 'b', 'a']);
		const a = history.deckHistory.find((d) => d.id === 'a')!;
		expect(a.campaign?.title).toBe('First');
		expect(a.outcome).toBe('cleared');
		// An unlisted campaign keeps its deck but not its identity.
		expect(history.deckHistory.find((d) => d.id === 'b')!.campaign).toBeNull();
		// No recorded ending: no outcome and no tier.
		expect(history.deckHistory.find((d) => d.id === 'c')).toMatchObject({
			outcome: null,
			tier: null
		});
	});

	it('sums an investigator across its decks', () => {
		const roland = history.investigatorCareers[0];
		expect(roland).toMatchObject({ code: '01001', decks: 2, xp: 15, cls: 'guardian' });
		expect(roland.record).toMatchObject({ losses: 1, special: 0 });
		expect(roland.record.plays).toEqual({ total: 2, byTier: { standard: 1, hard: 1 } });
		expect(roland.record.wins.total).toBe(1);
		expect(winRate(roland.record)).toBe(50);
		expect(roland.cards).toEqual([{ code: '01020', decks: 2 }]);
		expect(roland.archetypes).toEqual([{ id: 'melee', decks: 1, investigators: ['01001'] }]);
		expect(roland.classCards).toEqual({ guardian: 2 });
		expect(new Date(roland.firstPlayed!).getUTCFullYear()).toBe(2022);
	});

	it('sums the career, its classes and its years', () => {
		const c = history.deckCareer;
		expect(c).toMatchObject({ decks: 3, investigators: 2, xp: 15 });
		expect(c.classes.map((k) => [k.cls, k.decks, k.investigators])).toEqual([
			['guardian', 2, 1],
			['seeker', 1, 1]
		]);
		expect(c.years.map((y) => [y.year, y.decks, y.debuts])).toEqual([
			[2022, 1, ['01001']],
			[2023, 2, ['01002']]
		]);
		expect(c.archetypes).toEqual([{ id: 'melee', decks: 1, investigators: ['01001'] }]);
		expect(winRate(history.investigatorCareers[1].record)).toBeNull();
	});
});

describe('owned products never leave a blank to fill', () => {
	const owned = [Product.RevisedCoreSet];
	const career = (code: string) => ({ code }) as InvestigatorCareer;
	const names = (codes: { name: string }[]) => codes.map((c) => c.name);

	it('the roster holds the owned investigators, plus any played from elsewhere', () => {
		const none = investigatorRoster(owned, null, []);
		expect(names(none)).toContain('Roland Banks');
		expect(names(none)).not.toContain('Zoey Samaras');

		// Zoey (Dunwich) was played with a borrowed deck: she is on the roster, as played.
		const played = [career('02001')];
		const roster = investigatorRoster(owned, null, played);
		expect(roster).toHaveLength(none.length + 1);
		expect(playedOf(roster, played)).toBe(1);
		expect(names(investigatorRoster(owned, 'guardian', played))).toEqual(
			expect.arrayContaining(['Roland Banks', 'Zoey Samaras'])
		);
	});

	it('owning everything lists every investigator', () => {
		expect(investigatorRoster(null, null, []).length).toBeGreaterThan(
			investigatorRoster(owned, null, []).length
		);
	});

	it('the weakness pool holds the owned basic weaknesses, plus any drawn from elsewhere', () => {
		const pool = basicWeaknessPool(owned);
		expect(names(pool)).toContain('Amnesia');
		expect(names(pool)).not.toContain('Chronophobia'); // Dunwich
		const withDrawn = basicWeaknessPool(owned, ['02039']);
		expect(names(withDrawn)).toContain('Chronophobia');
		expect(withDrawn).toHaveLength(pool.length + 1);
	});

	it('an archetype built from unowned cards is not offered', () => {
		const collection = (products: Product[]) =>
			getAllCards().filter((c) => products.includes(c.product));
		const core = buildableArchetypes(collection(owned));
		expect(core.has('melee')).toBe(true);
		expect(core.has('events')).toBe(true); // any collection can build it
		expect(core.has('bless')).toBe(false); // bless tokens came with The Innsmouth Conspiracy
		expect(
			buildableArchetypes(collection([Product.TheInnsmouthConspiracyInvestigatorExpansion])).has(
				'bless'
			)
		).toBe(true);
	});
});
