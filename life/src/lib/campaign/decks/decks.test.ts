import { describe, expect, it } from 'vitest';
import { cardByCode, getAllCards } from '$lib/card-data';
import cardsData from '$lib/data/cards.json';
import { Product, Slot } from '@5argon/arkham-kohaku';
import type {
	CardStat,
	DeckEntry,
	DeckHistoryEntry,
	InsightDeck,
	InvestigatorCareer,
	InvestigatorDecks
} from '$lib/profile/profile-types';
import { insightRows } from '$lib/campaign/utils/card-filters';
import { investigatorSlug, resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';
import { DECK_ARCHETYPES, archetypesOf, buildableArchetypes } from './archetypes';
import {
	canonCardCode,
	canonInvestigator,
	canonPlayerCards,
	cardPrintings,
	deckBackAsksForChoice,
	deckFrontCode,
	hasCorePrinting,
	hasDeckbuildingChoice,
	investigatorIdentities,
	investigatorName
} from './card-identity';
import { CARD_ROLES, CARD_TAGS, CARD_THEMES, cardRoleIndices, cardTags } from './card-roles';
import {
	basicWeaknessPool,
	cardInsights,
	cardUsageChapters,
	MULTICLASS,
	playerCardUsage,
	classCardUsers,
	loadout,
	ownedCanonCards,
	ownedNonCoreRanks,
	pickRateFloor,
	productItems,
	productUsage,
	purchasesByLevel,
	rankedCards,
	topBy,
	topPickRates,
	traitUsage
} from './card-views';
import { deckCareerAccumulator, type DeckInput } from './deck-career';
import { buildDeckHistory } from './deck-history';
import { emptyDeckTotals } from './deck-totals';
import { parseDeckVersions } from './deck-versions';
import { deckListing, deckRecordLines, deckShape, perList, roleShares } from './deck-views';
import {
	classAffinities,
	investigatorFates,
	investigatorUsage,
	ownedInvestigatorRoster,
	playedOf,
	statAverages,
	usageByClass,
	usageByProduct
} from './investigator-views';
import { winRate } from './play-record';
import { SPECIALTY_INVESTIGATORS } from './specialties';
import { REWARD_CARDS_GROUP, STARTER_DECKS_GROUP } from './product-groups';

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

	it('folds an investigator across reprints, parallels, novellas and second printings', () => {
		expect(canonInvestigator('01501')).toBe('01001'); // Revised Core Roland
		expect(canonInvestigator('90024')).toBe('01001'); // parallel Roland
		expect(canonInvestigator('98004')).toBe('01001'); // novella Roland
		expect(canonInvestigator('98010')).toBe('05001'); // promo Carolyn Fern, the Guardian one
		expect(canonInvestigator('11008')).toBe('11007'); // Agatha Crane's other class
	});

	it('keeps a Chapter 2 namesake apart, with its own name and page', () => {
		// The 2026 Core Set's and the Investigator Decks' versions only share a name.
		for (const code of ['12001', '12004', '12007', '12010', '60151', '60251', '60451'])
			expect(canonInvestigator(code)).toBe(code);
		expect(investigatorName('12001')).toBe('Daniela Reyes (Chapter 2)');
		expect(investigatorName('08001')).toBe('Daniela Reyes');
		expect(investigatorSlug('12001')).toBe('12001');
		expect(investigatorSlug('98010')).toBe('05001');
		expect(resolveInvestigatorSlug('12001')?.code).toBe('12001');
		expect(resolveInvestigatorSlug('01501')).toBeNull();
	});

	it("counts a deck as the investigator on its front, a parallel front as the investigator's own", () => {
		expect(deckFrontCode({ investigatorCode: '08001', alternateFrontCode: '12001' })).toBe('12001');
		expect(deckFrontCode({ investigatorCode: '01001', alternateFrontCode: '90024' })).toBe('01001');
		expect(deckFrontCode({ investigatorCode: '01001', alternateFrontCode: null })).toBe('01001');
	});

	it('follows the printing a reprint duplicates, never a shared name', () => {
		// On Your Own (3) from Return to the Forgotten Age is a permanent of its own.
		expect(canonCardCode('53010')).toBe('53010');
		expect(canonCardCode('04236')).toBe('04236');
		// Charisma: The Dunwich Legacy, the Revised Core Set and the 2026 Core Set.
		expect(canonCardCode('02158')).toBe('01694');
		expect(canonCardCode('12095')).toBe('01694');
		expect(hasCorePrinting('02158')).toBe(true);
		expect(hasCorePrinting('04236')).toBe(false);
	});

	it('the resolved cards carry every duplicate link of the bundled data', () => {
		const linked = (cardsData as unknown as { code: string; duplicate_of?: string }[]).filter(
			(c) => c.duplicate_of
		);
		expect(linked.length).toBeGreaterThan(100);
		for (const raw of linked)
			expect(cardByCode(raw.code)?.duplicateOf, raw.code).toBe(raw.duplicate_of);
		expect(getAllCards().filter((c) => c.duplicateOf)).toHaveLength(linked.length);
	});

	it('lists each investigator once', () => {
		const names = investigatorIdentities().map((c) => investigatorName(c.code));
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

	it('the tag list matches the generated table', () => {
		expect([...CARD_ROLES, ...CARD_THEMES]).toEqual([...CARD_TAGS]);
	});

	it('tags themes', () => {
		expect(cardTags('01020').has('melee')).toBe(true);
		expect(cardTags('02234').has('lowMoney')).toBe(true); // Dark Horse
		// The card a deck takes, not the card bonded to it: Hallowed Mirror, not Soothing Melody.
		expect(cardTags('05313').has('bonded')).toBe(true);
		expect(cardTags('05314').has('bonded')).toBe(false);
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
		// Machete costs 3, two Beat Cop (2) cost 4 each; Guts has no cost.
		expect(decks[0].totals).toMatchObject({ costed: 3, costSum: 11 });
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
		expect(cardStats[canonCardCode('01020')]).toEqual({ decks: 1, eligible: 2, bought: 0, cut: 0 });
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

describe('the deck scan beyond one deck', () => {
	it('counts a table partner once per campaign, however many decks the subject brought', () => {
		const acc = deckCareerAccumulator();
		// Two-handed: Roland and Daisy are the subject's, Wendy is a friend's.
		acc.add(deck('a', '01001', [], { campaignId: 'c1', tableInvestigators: ['01002', '01005'] }));
		acc.add(deck('b', '01002', [], { campaignId: 'c1', tableInvestigators: ['01001', '01505'] }));
		acc.add(deck('c', '01001', [], { campaignId: 'c2', tableInvestigators: ['01005'] }));
		const { partners, investigatorDecks } = acc.result();
		expect(partners).toEqual([
			{ code: '01005', decks: 2 },
			{ code: '01001', decks: 1 },
			{ code: '01002', decks: 1 }
		]);
		expect(investigatorDecks.find((i) => i.code === '01001')?.partners).toEqual([
			{ code: '01005', decks: 2 },
			{ code: '01002', decks: 1 }
		]);
	});

	it('remembers the one deck behind a card used once, under its canonical printing', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01088': 1, '01020': 1 } }]));
		acc.add(deck('b', '01002', [{ slots: { '01588': 1 } }]));
		const { usedOnceRaw } = acc.result();
		// Emergency Cache ran in two decks, under two printings.
		expect(usedOnceRaw['01588']).toBeUndefined();
		expect(usedOnceRaw[canonCardCode('01020')]).toEqual({
			investigator: '01001',
			campaignId: 'c-a'
		});
	});

	it('records the deckbuilding choices as fields', () => {
		const acc = deckCareerAccumulator();
		acc.add({
			...deck('a', '06003', []),
			investigator: { ...investigator('06003'), factionSelected: 'seeker', deckSizeSelected: 30 }
		});
		expect(acc.result().decks[0].options).toEqual({ faction: 'seeker', deckSize: 30 });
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
		expect(c).toMatchObject({ decks: 3, xp: 15 });
		expect(history.investigatorCareers).toHaveLength(2);
		expect(c.classes.map((k) => [k.cls, k.decks])).toEqual([
			['guardian', 2],
			['seeker', 1]
		]);
		expect(c.years.map((y) => [y.year, y.decks, y.debuts])).toEqual([
			[2022, 1, ['01001']],
			[2023, 2, ['01002']]
		]);
		expect(c.archetypes).toEqual([{ id: 'melee', decks: 1, investigators: ['01001'] }]);
		expect(winRate(history.investigatorCareers[1].record)).toBeNull();
	});

	it('counts an investigator with printings in two classes under the one most decks were', () => {
		// Carolyn Fern: one Guardian deck (05001), two Seeker decks (60251).
		const carolyn = buildDeckHistory({
			decks: [
				entry('a', '05001', 'guardian'),
				entry('b', '05001', 'seeker'),
				entry('c', '05001', 'seeker')
			],
			investigatorDecks: [],
			campaigns: [],
			playDates: {},
			playOutcomes: {},
			traumaEvents: []
		});
		expect(carolyn.investigatorCareers[0].cls).toBe('seeker');
		expect(carolyn.deckHistory.map((d) => d.cls)).toEqual(['seeker', 'seeker', 'seeker']);
		expect(carolyn.deckCareer.classes.map((k) => [k.cls, k.decks])).toEqual([['seeker', 3]]);
		const roster = ownedInvestigatorRoster(null, 'seeker', carolyn.investigatorCareers);
		expect(roster.find((r) => r.card.code === '05001')).toMatchObject({ cls: 'seeker', decks: 3 });
		expect(
			ownedInvestigatorRoster(null, 'guardian', carolyn.investigatorCareers).some(
				(r) => r.card.code === '05001'
			)
		).toBe(false);
	});
});

describe('deckbuilding choices', () => {
	it('asks for one only on a back that offers it', () => {
		// Wendy Adams' own back has no choice; her parallel back asks for blessed or cursed.
		expect(deckBackAsksForChoice('01005', undefined)).toBe(false);
		expect(deckBackAsksForChoice('01005', 'front')).toBe(false);
		expect(deckBackAsksForChoice('01005', 'back')).toBe(true);
		expect(deckBackAsksForChoice('01005', 'both')).toBe(true);
		// Carson Sinclair picks a class; Roland Banks picks nothing.
		expect(deckBackAsksForChoice('09001', undefined)).toBe(true);
		expect(deckBackAsksForChoice('01001', undefined)).toBe(false);
		expect(hasDeckbuildingChoice('01005')).toBe(true);
		expect(hasDeckbuildingChoice('01001')).toBe(false);
	});
});

describe('investigator usage', () => {
	const career = (
		code: string,
		cls: string,
		decks: number,
		more: Partial<InvestigatorCareer> = {}
	) =>
		({
			code,
			cls,
			decks,
			parallel: 0,
			parallelFront: 0,
			parallelBack: 0,
			...more
		}) as InvestigatorCareer;
	// Roland: 5 decks, 3 with a parallel side (front only, back only, both).
	const roland = career('01001', 'guardian', 5, { parallel: 3, parallelFront: 2, parallelBack: 2 });

	it('counts promo, novella and reprint printings as the investigator', () => {
		const codes = investigatorUsage(null, null, [], false).map((e) => e.code);
		for (const reprint of ['98004', '98001', '98010', '99001', '01501', '90024'])
			expect(codes).not.toContain(reprint);
	});

	it('gives a parallel its own portrait, right after the original, with its front and back decks', () => {
		const entries = investigatorUsage(null, 'guardian', [roland], true);
		const at = entries.findIndex((e) => e.code === '01001');
		expect(entries[at]).toMatchObject({ decks: 2 });
		expect(entries[at + 1]).toMatchObject({
			code: '90024',
			canon: '01001',
			group: Product.ParallelInvestigators,
			decks: 3,
			sides: { front: 2, back: 2 }
		});
		expect(
			investigatorUsage(null, 'guardian', [roland], false).find((e) => e.code === '01001')
		).toMatchObject({ decks: 5 });
	});

	it('leaves out an unowned parallel nobody played', () => {
		const owned = [Product.RevisedCoreSet];
		expect(investigatorUsage(owned, null, [], true).some((e) => e.code === '90024')).toBe(false);
		expect(investigatorUsage(owned, null, [roland], true).some((e) => e.code === '90024')).toBe(
			true
		);
	});

	it('groups by chapter, then by class or by product, the starter decks as one', () => {
		const entries = investigatorUsage(null, null, [], false);
		const byClass = usageByClass(entries);
		expect(byClass.map((c) => c.chapter)).toEqual([1, 2]);
		const [one] = usageByProduct(entries);
		const keys = one.groups.map((g) => g.key);
		expect(keys[0]).toBe(Product.CoreSet);
		expect(one.groups.find((g) => g.key === STARTER_DECKS_GROUP)?.entries).toHaveLength(5);
		expect(keys).toContain(Product.TheDunwichLegacyInvestigatorExpansion);
		expect(keys).not.toContain(Product.RevisedCoreSet);
	});
});

describe('player card usage', () => {
	const stats = (codes: string[]) =>
		Object.fromEntries(codes.map((code) => [code, { decks: 2 } as CardStat]));

	it('lists every player card once, played when any printing ran', () => {
		const cells = playerCardUsage(stats(['01516']), null, null);
		expect(cells).toHaveLength(canonPlayerCards().length);
		expect(new Set(cells.map((c) => c.code)).size).toBe(cells.length);
		expect(cells.filter((c) => c.decks > 0).map((c) => c.code)).toEqual(['01516']);
		// The old Core Set printing of .45 Automatic counts as the Revised Core Set one.
		expect(cells.find((c) => c.code === canonCardCode('01016'))?.decks).toBe(2);
	});

	it('orders a box from before Edge of the Earth by class, then by card number', () => {
		const dwl = playerCardUsage({}, null, null).filter(
			(c) => c.product === Product.TheDunwichLegacyInvestigatorExpansion
		);
		const runs = [...new Set(dwl.map((c) => c.run))];
		expect(runs.indexOf('guardian')).toBeLessThan(runs.indexOf('seeker'));
		expect(runs.at(-1)).toBe('neutral');
		const guardians = dwl.filter((c) => c.run === 'guardian').map((c) => c.code);
		expect(guardians).toEqual([...guardians].sort());
	});

	it('puts a card under an owned printing when its canonical one is not owned', () => {
		const reprint = canonPlayerCards().find(
			(c) =>
				c.product !== Product.CoreSet2026 &&
				cardPrintings(c.code).some((p) => p.product === Product.CoreSet2026)
		)!;
		const cells = playerCardUsage({}, [Product.CoreSet2026], null);
		expect(cells.find((c) => c.code === reprint.code)).toMatchObject({
			product: Product.CoreSet2026,
			chapter: 2
		});
		expect(cells.every((c) => c.chapter === 2)).toBe(true);
	});

	it('puts the reward cards in a group of their own, last in their chapter', () => {
		const cells = playerCardUsage({}, null, null);
		const rewards = cells.filter((c) => c.group === REWARD_CARDS_GROUP).map((c) => c.code);
		expect(rewards).toEqual(
			expect.arrayContaining(
				canonPlayerCards()
					.filter((c) => c.reward)
					.map((c) => c.code)
			)
		);
		expect(rewards).toContain('12181'); // Collector, out of the 2026 Core Set
		const two = cardUsageChapters(cells, 'product').find((ch) => ch.chapter === 2)!;
		expect(two.blocks.at(-1)?.key).toBe(REWARD_CARDS_GROUP);
		expect(
			two.blocks.some(
				(b) =>
					b.key === Product.CoreSet2026 &&
					b.sections[0].runs.some((r) => r.cells.some((c) => c.code === '12181'))
			)
		).toBe(false);
		const neutral = cardUsageChapters(cells, 'class')
			.find((ch) => ch.chapter === 2)!
			.blocks.find((b) => b.key === 'neutral')!;
		expect(neutral.sections[0].runs.at(-1)?.key).toBe(REWARD_CARDS_GROUP);
	});

	it('groups by product with class runs inside, or by class with products inside', () => {
		const cells = playerCardUsage({}, null, null);
		const [one] = cardUsageChapters(cells, 'product');
		const starters = one.blocks.find((b) => b.key === STARTER_DECKS_GROUP)!;
		expect(starters.sections[0].runs.map((r) => r.key).slice(0, 5)).toEqual([
			'guardian',
			'seeker',
			'rogue',
			'mystic',
			'survivor'
		]);
		const [byClass] = cardUsageChapters(cells, 'class');
		expect(byClass.blocks.map((b) => b.key)).toEqual([
			'guardian',
			'seeker',
			'rogue',
			'mystic',
			'survivor',
			MULTICLASS,
			'neutral'
		]);
		const [guardian] = byClass.blocks[0].sections;
		expect(guardian.band).toBe('all');
		expect(guardian.runs[0].key).toBe(Product.RevisedCoreSet);
		expect(guardian.total).toBe(guardian.runs.reduce((n, r) => n + r.cells.length, 0));
	});

	it('splits each group into level 0 and levels 1–5 before the inner dimension', () => {
		const cells = playerCardUsage({}, null, null);
		const [one] = cardUsageChapters(cells, 'product', true);
		const rcore = one.blocks.find((b) => b.key === Product.RevisedCoreSet)!;
		const [zero, upgraded] = rcore.sections;
		expect([zero.band, upgraded.band]).toEqual(['zero', 'upgraded']);
		expect(zero.runs.flatMap((r) => r.cells).every((c) => c.level === 0)).toBe(true);
		expect(upgraded.runs.flatMap((r) => r.cells).every((c) => c.level > 0)).toBe(true);
		expect(zero.total + upgraded.total).toBe(rcore.total);
		expect(zero.runs.map((r) => r.key).slice(0, 2)).toEqual(['guardian', 'seeker']);
		// A group with no card of a band has no section for it.
		const [byClass] = cardUsageChapters(
			cells.filter((c) => c.level > 0),
			'class',
			true
		);
		expect(byClass.blocks.every((b) => b.sections.map((x) => x.band).join() === 'upgraded')).toBe(
			true
		);
	});
});

describe('owned products never leave a blank to fill', () => {
	const owned = [Product.RevisedCoreSet];
	const career = (code: string, cls: string) => ({ code, cls, decks: 1 }) as InvestigatorCareer;
	const names = (entries: { card: { name: string } }[]) => entries.map((e) => e.card.name);

	it('the roster holds the owned investigators, plus any played from elsewhere', () => {
		const none = ownedInvestigatorRoster(owned, null, []);
		expect(names(none)).toContain('Roland Banks');
		expect(names(none)).not.toContain('Zoey Samaras');

		// Zoey (Dunwich) was played with a borrowed deck: she is on the roster, as played.
		const played = [career('02001', 'guardian')];
		const roster = ownedInvestigatorRoster(owned, null, played);
		expect(roster).toHaveLength(none.length + 1);
		expect(playedOf(roster)).toBe(1);
		expect(names(ownedInvestigatorRoster(owned, 'guardian', played))).toEqual(
			expect.arrayContaining(['Roland Banks', 'Zoey Samaras'])
		);
		const [chapterOne] = usageByClass(investigatorUsage(owned, null, played, false));
		expect(chapterOne.groups.find((g) => g.key === 'guardian')).toMatchObject({ played: 1 });
	});

	it('owning everything lists every investigator', () => {
		expect(investigatorUsage(null, null, [], false)).toHaveLength(investigatorIdentities().length);
		expect(ownedInvestigatorRoster(null, null, []).length).toBeGreaterThan(
			ownedInvestigatorRoster(owned, null, []).length
		);
		expect(ownedInvestigatorRoster(null, null, [])).toHaveLength(investigatorIdentities().length);
	});

	it('the weakness pool holds the owned basic weaknesses, plus any drawn from elsewhere', () => {
		const pool = basicWeaknessPool(owned);
		expect(pool.map((c) => c.name)).toContain('Amnesia');
		expect(pool.map((c) => c.name)).not.toContain('Chronophobia'); // Dunwich
		const withDrawn = basicWeaknessPool(owned, ['02039']);
		expect(withDrawn.map((c) => c.name)).toContain('Chronophobia');
		expect(withDrawn).toHaveLength(pool.length + 1);
	});

	it('an archetype built from unowned cards is not offered', () => {
		const core = buildableArchetypes(ownedCanonCards(owned, null));
		expect(core.has('melee')).toBe(true);
		expect(core.has('events')).toBe(true); // any collection can build it
		expect(core.has('bless')).toBe(false); // bless tokens came with The Innsmouth Conspiracy
		expect(
			buildableArchetypes(
				ownedCanonCards([Product.TheInnsmouthConspiracyInvestigatorExpansion], null)
			).has('bless')
		).toBe(true);
	});

	it('a card is owned when any printing is, and counted once', () => {
		const oldCore = ownedCanonCards([Product.CoreSet], null);
		// Emergency Cache, owned through the old Core Set, is its Revised Core Set printing.
		expect(oldCore.map((c) => c.code)).toContain('01588');
		const both = ownedCanonCards([Product.CoreSet, Product.RevisedCoreSet], null);
		expect(both.filter((c) => c.name === 'Emergency Cache' && !c.xp)).toHaveLength(1);
		expect(ownedCanonCards(owned, 'guardian').every((c) => c.cardClass?.class1)).toBe(true);
	});
});

describe('card views', () => {
	const stat = (decks: number, more: Partial<CardStat> = {}): CardStat => ({
		decks,
		bought: 0,
		cut: 0,
		eligible: decks,
		...more
	});
	// Machete, Beat Cop (2), Emergency Cache, Magnifying Glass, Charisma, Rite of Seeking (4).
	const cardStats: Record<string, CardStat> = {
		'01520': stat(3, { eligible: 4 }),
		'01528': stat(1, { bought: 1, eligible: 4 }),
		'01588': stat(2, { cut: 1, eligible: 10 }),
		'01530': stat(2, { eligible: 2 }),
		'01694': stat(1, { bought: 1 }),
		'02233': stat(1, { bought: 1 })
	};

	it('narrows the cards the decks ran to a class or a type', () => {
		expect(rankedCards(cardStats)).toHaveLength(6);
		expect(rankedCards(cardStats, { cls: 'guardian' }).map((r) => r.card.code)).toEqual([
			'01520',
			'01528'
		]);
		expect(rankedCards(cardStats, { type: 'event' }).map((r) => r.card.code)).toEqual(['01588']);
	});

	it('ranks by a stat, zeroes left out, most decks first on a tie', () => {
		const ranks = rankedCards(cardStats);
		expect(topBy(ranks, (r) => r.stat.decks, 2).map((r) => r.card.code)).toEqual([
			'01520',
			'01588'
		]);
		expect(topBy(ranks, (r) => r.stat.cut, 5).map((r) => r.card.code)).toEqual(['01588']);
		// Three purchases tie on one deck each: by name.
		expect(topBy(ranks, (r) => r.stat.bought, 5).map((r) => r.card.name)).toEqual([
			'Beat Cop',
			'Charisma',
			'Rite of Seeking'
		]);
	});

	it('ranks pick rates only over cards enough decks could take', () => {
		const ranks = rankedCards(cardStats);
		expect(pickRateFloor(4)).toBe(3);
		expect(pickRateFloor(40)).toBe(8);
		// Magnifying Glass was picked by both decks that could, but two is under the floor.
		expect(topPickRates(ranks, 3, 2).map((r) => r.card.code)).toEqual(['01520', '01528']);
	});

	it('counts purchases by level and traits by deck inclusion', () => {
		const ranks = rankedCards(cardStats);
		expect(purchasesByLevel(ranks)).toEqual([0, 1, 1, 1, 0]);
		const traits = traitUsage(ranks, 3);
		expect(traits[0]).toEqual({ trait: 'Item', decks: 5, cards: 2 });
	});

	it('groups the most-run assets by slot', () => {
		const slots = loadout(rankedCards(cardStats, { type: 'asset' }), 4);
		expect(slots.map((s) => s.slot)).toEqual([Slot.Hand, Slot.Arcane, Slot.Ally]);
		expect(slots[0].cards.map((r) => r.card.code)).toEqual(['01520', '01530']);
	});

	it('counts the owned cards ever run, a reprint under any printing', () => {
		const rcore = cardInsights(cardStats, [Product.RevisedCoreSet], null);
		expect(rcore.played).toBe(5); // all but Rite of Seeking (4), which is not owned
		expect(rcore.byClass.find((c) => c.cls === 'guardian')).toMatchObject({ played: 2 });
		expect(rcore.byLevel.find((l) => l.level === 3)).toMatchObject({ played: 1 });
		expect(cardInsights(cardStats, [Product.RevisedCoreSet], 'seeker').played).toBe(1);
		// Charisma was run as its Revised Core Set printing; its Dunwich printing lights too.
		const dunwich = productUsage(cardStats, [Product.TheDunwichLegacyInvestigatorExpansion]);
		expect(dunwich[0].played).toBeGreaterThanOrEqual(2);
		const lit = productItems(Product.CoreSet2026, cardStats).items.filter(
			(i) => (i.iconCount ?? 0) > 0
		);
		expect(lit.map((i) => i.card.name)).toContain('Charisma');
	});

	it('keeps a card with a core printing out of the non-core ranking', () => {
		const nonCore = ownedNonCoreRanks(cardStats, null, null).map((r) => r.card.name);
		expect(nonCore).toEqual(['Rite of Seeking']);
		expect(ownedNonCoreRanks(cardStats, [Product.RevisedCoreSet], null)).toEqual([]);
	});

	it('ranks the investigators who ran the most cards of a class', () => {
		const careers = [
			{ code: '01001', decks: 2, classCards: { seeker: 3, guardian: 9 } },
			{ code: '01002', decks: 1, classCards: { seeker: 8 } },
			{ code: '01003', decks: 1, classCards: { rogue: 5 } }
		] as unknown as InvestigatorCareer[];
		expect(classCardUsers(careers, 'seeker', 8).map((c) => c.code)).toEqual(['01002', '01001']);
	});
});

describe('insight rows', () => {
	const decks: InsightDeck[] = [
		{ inv: '01001', slots: { '01586': 1 }, cantripMax: 0 },
		{ inv: '01002', slots: { '01587': 2 }, cantripMax: 0 }
	];
	const hasKnife = { label: () => 'Knife', pred: (d: InsightDeck) => !!d.slots['01586'] };

	it('counts the decks that meet a condition, or the rest of the lists', () => {
		const [used, notUsed] = insightRows([hasKnife, { ...hasKnife, not: true }], decks, 5);
		expect(used).toMatchObject({ count: 1, total: 5, investigators: ['01001'] });
		// Three lists ran no tracked card at all: they did not use it either.
		expect(notUsed).toMatchObject({ count: 4, total: 5, investigators: ['01002'] });
	});
});

describe('deck views', () => {
	const listed = (id: string, size: number, xp = 0): DeckHistoryEntry =>
		({
			id,
			xp,
			upgrades: 0,
			campaign: { title: id, code: 'notz', difficulty: 'standard', playerCount: 1 },
			totals: { ...emptyDeckTotals(), lists: size ? 1 : 0, size }
		}) as DeckHistoryEntry;

	it('names the smallest list only when it is another deck', () => {
		expect(deckRecordLines([listed('a', 33, 12)]).map((l) => l.id)).toEqual(['xp', 'size']);
		const two = deckRecordLines([listed('a', 33), listed('b', 30)]);
		expect(two.map((l) => [l.id, l.deck.id])).toEqual([
			['size', 'a'],
			['slim', 'b']
		]);
		expect(deckRecordLines([listed('a', 0)])).toEqual([]);
	});

	it('describes the average list from the sums', () => {
		const totals = {
			...emptyDeckTotals(),
			lists: 2,
			size: 60,
			types: [30, 20, 10] as [number, number, number],
			costs: [10, 10, 10, 10, 4, 6],
			// The six copies in the last column cost 6 each.
			costed: 50,
			costSum: 10 + 20 + 30 + 16 + 36,
			levels: [50, 4, 2, 2, 1, 1],
			icons: [10, 20, 30, 40, 5] as [number, number, number, number, number]
		};
		const shape = deckShape(totals);
		expect(shape).toMatchObject({ size: 30, cost: 2.2, levelled: 5 });
		expect(shape.types.map((t) => t.copies)).toEqual([15, 10, 5]);
		expect(shape.curve[5]).toEqual({ cost: 5, orMore: true, copies: 3 });
		expect(shape.icons[3]).toEqual({ icon: 'agility', count: 20 });
		expect(perList(5, emptyDeckTotals())).toBeNull();
		expect(roleShares({ ...totals, roles: [30, 0, 0, 0, 0, 0, 0, 0, 0] })[0].share).toBe(0.5);
	});

	it('lists the decks of listed campaigns and counts the rest', () => {
		const hidden = { ...listed('h', 30), campaign: null };
		const standalone = { ...listed('s', 30), campaign: null, standalone: true as const };
		expect(deckListing([listed('a', 30), hidden, standalone])).toMatchObject({
			hidden: 1,
			standalone: 1,
			listed: [{ id: 'a' }]
		});
	});
});

describe('investigator views', () => {
	const career = (code: string, cls: string, decks: number, more = {}) =>
		({ code, cls, decks, killed: 0, insane: 0, ...more }) as InvestigatorCareer;

	it('averages the stat line by decks, against the roster', () => {
		// Roland Banks (3 willpower) twice, Daisy Walker (3 willpower) once.
		const careers = [career('01001', 'guardian', 2), career('01002', 'seeker', 1)];
		const roster = ownedInvestigatorRoster([Product.RevisedCoreSet], null, careers);
		const combat = statAverages(careers, roster).find((a) => a.stat === 'combat')!;
		// Roland fights at 4, Daisy at 2.
		expect(combat.played).toBeCloseTo(10 / 3);
		expect(combat.gap).toBe(Math.round((combat.played - combat.roster) * 10) / 10);
	});

	it('lists the investigators an ending killed or drove insane, most often first', () => {
		const fates = investigatorFates([
			career('01001', 'guardian', 3, { killed: 1 }),
			career('01002', 'seeker', 3, { killed: 2, insane: 1 }),
			career('01003', 'rogue', 1)
		]);
		expect(fates.killed).toEqual([
			{ code: '01002', count: 2 },
			{ code: '01001', count: 1 }
		]);
		expect(fates).toMatchObject({ killedTotal: 3, insaneTotal: 1 });
	});

	it("reads each class's affinity from the career and the owned cards", () => {
		const careers = [career('01001', 'guardian', 2), career('01002', 'seeker', 1)];
		const sums = { decks: 0, xp: 0, record: { plays: { total: 0 }, wins: { total: 0 } } };
		const affinities = classAffinities({
			deckCareer: {
				...sums,
				decks: 3,
				classes: [
					{ ...sums, cls: 'guardian', decks: 2, xp: 9 },
					{ ...sums, cls: 'seeker', decks: 1 }
				]
			},
			investigatorCareers: careers,
			cardStats: { '01520': { decks: 2, bought: 0, cut: 0, eligible: 2 } },
			settings: { ownedProducts: [Product.RevisedCoreSet] }
		} as unknown as Parameters<typeof classAffinities>[0]);
		expect(affinities.map((a) => a.cls).slice(0, 2)).toEqual(['guardian', 'seeker']);
		expect(affinities[0]).toMatchObject({ decks: 2, played: 1, cardsPlayed: 1, xp: 9 });
		expect(affinities[0].share).toBeCloseTo(2 / 3);
		expect(affinities[0].top).toEqual(['01001']);
	});
});
