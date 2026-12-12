import { describe, expect, it } from 'vitest';
import { cardByCode, getAllCards } from '$lib/card-data';
import cardsData from '$lib/data/cards.json';
import {
	BasicAction,
	card as cardUtils,
	CardType,
	Product,
	Slot,
	type Card,
	type CardCode
} from '@5argon/arkham-kohaku';
import type {
	CardStat,
	DeckEntry,
	DeckHistoryEntry,
	InsightDeck,
	InvestigatorCareer,
	InvestigatorDecks
} from '$lib/profile/profile-types';
import {
	charismaRelicCards,
	coreAllyL0Cards,
	coreCantripCards,
	coreNeutralL0Cards,
	coreNeutralSkillUpgradeCards,
	desperateCards,
	eligibilityTargets,
	hasSlot,
	typeWithTrait,
	costsBetween,
	eventWithAction,
	isAlly,
	isFastEvent,
	levelBetween,
	healsDamage,
	healsHorror,
	isCircleUndoneMultiClass,
	isResourceTalent,
	isTarot,
	isCoreAllyL0,
	searchesBonded,
	spellAssetWithAction,
	hasTrait,
	specialistCards,
	specialistMatrix,
	specialistsFor,
	eligibilityTargetsOf,
	innateCards,
	insightRows,
	spotlightTiles
} from '$lib/campaign/utils/card-filters';
import { investigatorSlug, resolveInvestigatorSlug } from '$lib/campaign/profile/profile-slugs';
import {
	canonCardCode,
	countsFor,
	canonInvestigator,
	canonPlayerCards,
	cardPrintings,
	deckBackAsksForChoice,
	deckFrontCode,
	hasCorePrinting,
	investigatorIdentities,
	isChapterTwo,
	investigatorName
} from './card-identity';
import {
	basicWeaknessPool,
	cardInsights,
	cardUsageChapters,
	MULTICLASS,
	trackedCanonCards,
	playerCardUsage,
	productItems,
	purchasesByLevel,
	rankedCards,
	coverageAward,
	sharePercent,
	topBy,
	topBySlot,
	usageTier,
	usageTierCut,
	utilizationItems,
	weaknessChapters,
	type CardUsageCell
} from './card-views';
import { COVERAGE_AWARDS } from '$lib/campaign/profile/profile-settings';
import { deckCareerAccumulator, type DeckInput } from './deck-career';
import { choiceCounts, choiceSets } from './deck-choices';
import {
	secondaryClassCards,
	secondaryClasses,
	splashableCards,
	usableCards,
	usableForms
} from './deck-access';
import { anyForm } from '$lib/campaign/utils/card-forms';
import { hasTag } from '$lib/campaign/utils/card-tags';
import { isReleased } from '$lib/campaign/utils/ownership';
import { buildDeckHistory, namedInsightDecks } from './deck-history';
import { emptyDeckTotals } from './deck-totals';
import { parseDeckVersions, type DeckVersionSlots } from './deck-versions';
import {
	chainFootprint,
	eligibilityAccumulator,
	multiClassAccessAccumulator
} from './insight-scan';
import { commitIcons, countedDecks, deckListing, perList } from './deck-views';
import {
	investigatorUsage,
	decksByClass,
	dominantStats,
	ofClass,
	ofStat,
	trackedInvestigatorRoster,
	playedByClass,
	playedOf,
	usageByClass,
	usageByProduct
} from './investigator-views';
import { REWARD_CARDS_GROUP, STARTER_DECKS_GROUP } from './product-groups';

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
		// Agatha Crane came as two investigators, one of each class.
		expect(canonInvestigator('11008')).toBe('11008');
		expect([investigatorName('11007'), investigatorName('11008')]).toEqual([
			'Agatha Crane (Seeker)',
			'Agatha Crane (Mystic)'
		]);
	});

	it('keeps a Chapter 2 namesake apart, with its own name and page', () => {
		// The 2026 Core Set's and the Investigator Decks' versions only share a name.
		for (const code of ['12001', '12004', '12007', '12010', '60151', '60251', '60451'])
			expect(canonInvestigator(code)).toBe(code);
		expect(investigatorName('12001')).toBe('Daniela Reyes');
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

	it('folds a modified reprint, unless it is a significant one', () => {
		for (const code of cardUtils.modifiedReprints) {
			const card = cardByCode(code)!;
			const original = cardByCode(card.duplicateOf!)!;
			expect(card.name, code).toBe(original.name);
			const own = cardUtils.isSignificantModifiedReprint(card);
			expect(canonCardCode(code) === canonCardCode(original.code), code).toBe(!own);
		}
		// Ward of Protection is the Revised Core Set's; the 2026 Machete and Guts are not.
		expect(canonCardCode('12065')).toBe('01565');
		expect(canonCardCode('12020')).toBe('12020');
		expect(canonCardCode('12090')).toBe('12090');
		expect(canonCardCode('01020')).toBe('01520');
		expect(hasCorePrinting('12020')).toBe(true);
		expect(
			canonPlayerCards()
				.filter((c) => c.name === 'Machete')
				.map((c) => c.code)
		).toEqual(expect.arrayContaining(['01520', '12020']));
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

	it('lists each investigator once, with a name once per chapter', () => {
		const ids = investigatorIdentities();
		expect(new Set(ids.map((c) => c.code)).size).toBe(ids.length);
		// A Chapter 2 namesake shares its Chapter 1 name; two of a class within a chapter never do.
		for (const two of [false, true]) {
			const names = ids.filter((c) => isChapterTwo(c) === two).map((c) => investigatorName(c.code));
			expect(new Set(names).size).toBe(names.length);
		}
		expect(ids.map((c) => investigatorName(c.code))).toContain('Roland Banks');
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
	versions: {
		slots: Record<string, number>;
		xp_spent?: number | null;
		xp?: number | null;
		xp_adjustment?: number;
	}[],
	extra: Partial<DeckInput> = {}
): DeckInput {
	return {
		id,
		owner: null,
		campaignId: `c-${id}`,
		source: 'campaign',
		investigator: investigator(inv),
		versions: parseDeckVersions({
			versions: versions.map((v, i) => ({
				sequenceIndex: i,
				ahdbJson: JSON.stringify({ name: `Deck ${id}`, ...v })
			}))
		}),
		...extra
	};
}

describe('deck career', () => {
	it('counts a levelled card missing from the first version as bought', () => {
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
		expect(cardStats[canonCardCode('01088')]).toEqual({ decks: 1, bought: 0 });
		expect(cardStats[canonCardCode('01018')]).toEqual({ decks: 1, bought: 0 });
		expect(cardStats[canonCardCode('01028')]).toEqual({ decks: 1, bought: 1 });
		expect(cardStats[canonCardCode('01020')]).toEqual({ decks: 1, bought: 0 });
		expect(decks[0]).toMatchObject({
			investigator: '01001',
			class: 'guardian',
			upgrades: 1,
			xp: 4
		});
		expect(decks[0].totals.size).toBe(5);
	});

	it('records the XP earned by each version and when each card came in or went out', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [
				{ slots: { '01020': 1, '01088': 2, '01018': 2 } },
				// Emergency Cache cut; Beat Cop upgraded to Beat Cop (2).
				{ slots: { '01020': 1, '01028': 2 }, xp_spent: 4 },
				{ slots: { '01020': 1, '01028': 2, '01088': 1 }, xp_spent: 3 }
			])
		);
		const [d] = acc.result().decks;
		// No XP recorded to spend: each version earned what it spent.
		expect(d.earnedXp).toEqual([0, 4, 7]);
		expect(d.cardsIn).toEqual({ [canonCardCode('01028')]: 1 });
		// Emergency Cache came back at the last version, but it went out at the second.
		expect(d.cardsOut).toEqual({
			[canonCardCode('01088')]: 1,
			[canonCardCode('01018')]: 1
		});
	});

	it('counts the XP earned past what the version before left unspent', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [
				{ slots: { '01020': 1 } },
				{ slots: { '01020': 1 }, xp: 10, xp_spent: 7 },
				// 3 left over, so 3 earned.
				{ slots: { '01020': 1 }, xp: 6, xp_spent: 6 },
				// 1 more by hand.
				{ slots: { '01020': 1 }, xp: 10, xp_adjustment: 1, xp_spent: 8 }
			])
		);
		expect(acc.result().decks[0].earnedXp).toEqual([0, 10, 13, 24]);
	});

	it('a deck never upgraded has no XP path or timings', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01020': 1 } }]));
		const [d] = acc.result().decks;
		expect(d.earnedXp).toBeUndefined();
		expect(d.cardsIn).toBeUndefined();
		expect(d.cardsOut).toBeUndefined();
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
		const { weaknessDraws, cardStats, decks } = acc.result();
		expect(weaknessDraws).toEqual([
			{ code: canonCardCode('01096'), decks: 2, investigators: ['01001', '01002'] }
		]);
		expect(Object.keys(cardStats)).toHaveLength(0);
		expect(decks.map((d) => d.weaknesses)).toEqual([
			[canonCardCode('01096')],
			[canonCardCode('01096')]
		]);
	});

	it('counts a significant modified reprint for the original too, never the other way', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '12020': 2 } }])); // the 2026 Machete
		acc.add(deck('b', '01001', [{ slots: { '01020': 2 } }])); // the Core Set Machete
		acc.add(deck('c', '01001', [{ slots: { '01520': 1 } }, { slots: { '12020': 1 } }])); // both
		const { cardStats } = acc.result();
		expect(cardStats['01520']).toEqual({ decks: 3, bought: 0 });
		expect(cardStats['12020']).toEqual({ decks: 2, bought: 0 });
		expect(countsFor('12020')).toEqual(['12020', '01520']);
		expect(countsFor('01020')).toEqual(['01520']);
	});

	it('keeps the cards a deck counts for, over every version', () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '01001', [
				{ slots: { '12020': 2, '01089': 2 } },
				{ slots: { '12020': 2, '01028': 1 } }
			])
		);
		expect(acc.result().decks[0].cards).toEqual(['01520', '01528', '01589', '12020']);
	});

	it('counts any version of another modified reprint as the same card', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '12065': 2 } }])); // the 2026 Ward of Protection
		acc.add(deck('b', '01001', [{ slots: { '01065': 2 } }])); // the Core Set one
		const { cardStats } = acc.result();
		expect(cardStats[canonCardCode('12065')]).toEqual({ decks: 2, bought: 0 });
		expect(canonCardCode('12065')).toBe(canonCardCode('01065'));
	});

	it('counts each deck that ran a card once', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01020': 1 } }])); // Roland runs Machete
		acc.add(deck('b', '01501', [{ slots: { '01588': 1 } }])); // Roland again, without it
		acc.add(deck('c', '01002', [{ slots: { '01588': 1 } }])); // Daisy
		const { cardStats, investigatorDecks } = acc.result();
		expect(cardStats[canonCardCode('01020')]).toEqual({ decks: 1, bought: 0 });
		expect(cardStats['01588']).toEqual({ decks: 2, bought: 0 });
		// Both Roland printings are one investigator.
		expect(investigatorDecks.map((i) => i.code).sort()).toEqual(['01001', '01002']);
	});

	it('counts every player card an investigator ran', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01002', [{ slots: { '01031': 1, '01035': 1 } }]));
		acc.add(deck('b', '01002', [{ slots: { '01031': 1 } }]));
		acc.add(deck('c', '01001', [{ slots: { '01035': 1 } }]));
		const daisy = acc.result().investigatorDecks.find((i) => i.code === '01002')!;
		expect(daisy.cards).toEqual([
			{ code: canonCardCode('01031'), decks: 2 },
			{ code: canonCardCode('01035'), decks: 1 }
		]);
	});

	it('counts apart what the decks with the parallel back ran', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '02001', [{ slots: { '01020': 1 } }]));
		// Shrivelling is a splash on either back.
		const parallel = deck('b', '02001', [{ slots: { '01020': 1, '01060': 1 } }]);
		acc.add({
			...parallel,
			investigator: { ...parallel.investigator, alternateBackCode: '90059' }
		});
		const [zoey] = acc.result().investigatorDecks;
		expect(zoey.cards.map((c) => c.decks).sort()).toEqual([1, 2]);
		expect(zoey.parallelBackCards).toEqual(
			[canonCardCode('01020'), canonCardCode('01060')].sort().map((code) => ({ code, decks: 1 }))
		);
		expect(zoey.splashes).toEqual([{ code: canonCardCode('01060'), decks: 1 }]);
	});

	it("counts Roland Banks's Directives on his parallel front only", () => {
		const acc = deckCareerAccumulator();
		const front = (d: DeckInput): DeckInput => ({
			...d,
			investigator: { ...d.investigator, alternateFrontCode: '90024' }
		});
		acc.add(front(deck('a', '01001', [{ slots: { '90025': 1, '90026': 1, '90029': 1 } }])));
		acc.add(front(deck('b', '01001', [{ slots: { '90025': 1 } }, { slots: { '90025': 1 } }])));
		acc.add(deck('c', '01001', [{ slots: { '90025': 1 } }]));
		const { decks, investigatorDecks } = acc.result();
		expect(investigatorDecks[0].chosenCards).toEqual([
			{ code: '90025', decks: 2, later: 0 },
			{ code: '90026', decks: 1, later: 0 },
			{ code: '90029', decks: 1, later: 0 }
		]);
		expect(decks.map((d) => d.chosenCards)).toEqual([
			['90025', '90026', '90029'],
			['90025'],
			undefined
		]);
	});

	it("tells Lily Chen's first Discipline from those added later", () => {
		const acc = deckCareerAccumulator();
		// The first saved version has none yet.
		acc.add(
			deck('a', '08010', [
				{ slots: { '01088': 1 } },
				{ slots: { '08013a': 1 } },
				{ slots: { '08011a': 1, '08013a': 1 } }
			])
		);
		acc.add(deck('b', '08010', [{ slots: { '08011a': 1 } }]));
		const { decks, investigatorDecks } = acc.result();
		expect(investigatorDecks[0].chosenCards).toEqual([
			{ code: '08011a', decks: 2, later: 1 },
			{ code: '08013a', decks: 1, later: 0 }
		]);
		expect(decks.map((d) => d.chosenLater)).toEqual([['08011a'], undefined]);
	});

	it('counts apart what the decks with the parallel front ran', () => {
		const acc = deckCareerAccumulator();
		const front = deck('a', '01004', [{ slots: { '01065': 1 } }]);
		acc.add({ ...front, investigator: { ...front.investigator, alternateFrontCode: '90017' } });
		acc.add(deck('b', '01004', [{ slots: { '01065': 1, '01060': 1 } }]));
		const [agnes] = acc.result().investigatorDecks;
		expect(agnes.parallelFrontCards).toEqual([{ code: canonCardCode('01065'), decks: 1 }]);
		expect(agnes.parallelBackCards).toEqual([]);
	});

	it('counts as splashed only what the level 0 allowance let in', () => {
		const acc = deckCareerAccumulator();
		// Zoey Samaras (Guardian) splashes Working a Hunch (Seeker), not Machete or Emergency Cache.
		acc.add(deck('a', '02001', [{ slots: { '01037': 2, '01020': 1, '01088': 1 } }]));
		acc.add(deck('b', '02001', [{ slots: { '01020': 1 } }, { slots: { '01037': 1 } }]));
		// Roland Banks takes it as one of his own Seeker cards.
		acc.add(deck('c', '01001', [{ slots: { '01037': 1 } }]));
		const { decks, investigatorDecks } = acc.result();
		const hunch = canonCardCode('01037');
		expect(investigatorDecks.find((i) => i.code === '02001')!.splashes).toEqual([
			{ code: hunch, decks: 2 }
		]);
		expect(investigatorDecks.find((i) => i.code === '01001')!.splashes).toEqual([]);
		expect(decks.map((d) => d.splashes)).toEqual([[hunch], [hunch], undefined]);
	});

	it('a deck recorded without a decklist still counts as a deck', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', []));
		const { decks } = acc.result();
		expect(decks).toHaveLength(1);
		expect(decks[0].totals).toEqual(emptyDeckTotals());
	});
});

describe('customizable cards by what a deck unlocked', () => {
	// Empirical Hypothesis is a discount only with Research Grant, its option 5.
	const EMPIRICAL_HYPOTHESIS = '09041';
	const RESEARCH_GRANT = 5;
	const decks = () => {
		const acc = deckCareerAccumulator();
		acc.add(
			deck('a', '09001', [{ slots: { [EMPIRICAL_HYPOTHESIS]: 1 } }], {
				customized: { [EMPIRICAL_HYPOTHESIS]: { level: 1, options: [RESEARCH_GRANT] } }
			})
		);
		acc.add(
			deck('b', '09001', [{ slots: { [EMPIRICAL_HYPOTHESIS]: 1 } }], {
				customized: { [EMPIRICAL_HYPOTHESIS]: { level: 1, options: [1, 0] } }
			})
		);
		acc.add(
			deck('c', '09001', [{ slots: { [EMPIRICAL_HYPOTHESIS]: 1 } }], {
				customized: { [EMPIRICAL_HYPOTHESIS]: { level: 0, options: [] } }
			})
		);
		return acc.result();
	};

	it('counts its decks by the options they unlocked', () => {
		const { cardStats, investigatorDecks } = decks();
		const unlocked = { [String(RESEARCH_GRANT)]: 1, '0,1': 1, '': 1 };
		expect(cardStats[EMPIRICAL_HYPOTHESIS]).toEqual({ decks: 3, bought: 0, unlocked });
		expect(investigatorDecks[0].cards).toEqual([
			{ code: EMPIRICAL_HYPOTHESIS, decks: 3, unlocked }
		]);
	});

	it('counts for a widget only the decks with an upgrade that meets it', () => {
		const { cardStats } = decks();
		const count = (predicate: (c: Card) => boolean) =>
			utilizationItems(predicate, cardStats, null, null).items.find(
				(i) => i.card.code === EMPIRICAL_HYPOTHESIS
			)?.iconCount;
		expect(count(hasTag('cost-discount'))).toBe(1);
		// The printed card meets a filter of its own: every deck.
		expect(count((c) => c.code === EMPIRICAL_HYPOTHESIS)).toBe(3);
	});
});

describe('the deck scan beyond one deck', () => {
	it('remembers the one deck behind a card used once, under its canonical printing', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '01088': 1, '01020': 1 } }]));
		acc.add(deck('b', '01002', [{ slots: { '01588': 1 } }]));
		const { usedOnceRaw } = acc.result();
		// Emergency Cache ran in two decks, under two printings.
		expect(usedOnceRaw['01588']).toBeUndefined();
		expect(usedOnceRaw[canonCardCode('01020')]).toEqual({
			owner: null,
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
		expect(acc.result().decks[0].options).toEqual({ class: 'seeker', deckSize: 30 });
	});
});

describe('deck history', () => {
	const entry = (id: string, inv: string, cls: string, xp = 0): DeckEntry => ({
		id,
		owner: `u-${id}`,
		campaignId: `c-${id}`,
		source: 'campaign',
		investigator: inv,
		class: cls,
		name: id,
		upgrades: 0,
		xp,
		totals: emptyDeckTotals(),
		cards: ['01520'],
		checks: { viciousBlow: 'kept' },
		customized: { '09021': { level: 1, options: [0] } }
	});
	const ran: InvestigatorDecks[] = [
		{
			code: '01001',
			cards: [{ code: '02302', decks: 2 }],
			extraDeck: [],
			parallelFrontCards: [],
			parallelBackCards: [],
			splashes: [],
			chosenCards: []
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
				draft: false,
				players: []
			}
		],
		playDates: {
			'c-a': Date.UTC(2022, 5, 1),
			'c-b': Date.UTC(2023, 5, 1),
			'c-c': Date.UTC(2023, 6, 1)
		},
		playOutcomes: {
			'c-a': { outcome: 'cleared', difficulty: 'standard', family: 'notz' },
			'c-b': { outcome: 'attempted', difficulty: 'hard', family: 'notz' },
			'c-c': { outcome: null, difficulty: 'standard', family: 'notz' }
		},
		showTrauma: true,
		memberCodes: ['u-x', 'u-a']
	});

	it('joins each deck with its campaign, newest first', () => {
		expect(history.deckHistory.map((d) => d.id)).toEqual(['c', 'b', 'a']);
		const a = history.deckHistory.find((d) => d.id === 'a')!;
		expect(a.campaign?.title).toBe('First');
		expect(a.outcome).toBe('cleared');
		// An unlisted campaign keeps its deck but not its identity.
		expect(history.deckHistory.find((d) => d.id === 'b')!.campaign).toBeNull();
		// Nor does it tell what the deck ran.
		expect(a).toMatchObject({ cards: ['01520'], checks: { viciousBlow: 'kept' } });
		const b = history.deckHistory.find((d) => d.id === 'b')!;
		expect(b.cards).toEqual([]);
		for (const told of ['checks', 'customized', 'member'] as const) expect(b[told]).toBeUndefined();
		// Whose deck it is, is told by the group's member, never by player code.
		expect(a.member).toBe(1);
		for (const d of history.deckHistory) expect(d).not.toHaveProperty('owner');
		// No recorded ending: no outcome and no difficulty.
		expect(history.deckHistory.find((d) => d.id === 'c')).toMatchObject({
			outcome: null,
			difficulty: null
		});
	});

	it('sums an investigator across its decks', () => {
		const roland = history.investigatorCareers[0];
		expect(roland).toMatchObject({ code: '01001', decks: 2, xp: 15, class: 'guardian' });
		expect(roland.cards).toEqual([{ code: '02302', decks: 2 }]);
		expect(new Date(roland.firstPlayed!).getUTCFullYear()).toBe(2022);
	});

	it('sums the career and its classes', () => {
		const c = history.deckCareer;
		expect(c).toMatchObject({ decks: 3, xp: 15 });
		expect(history.investigatorCareers).toHaveLength(2);
		expect(c.classes.map((k) => [k.class, k.decks])).toEqual([
			['guardian', 2],
			['seeker', 1]
		]);
	});
});

describe('what an investigator can use', () => {
	const code = (name: string, xp: number) =>
		canonCardCode(getAllCards().find((c) => c.name === name && (c.xp ?? 0) === xp)!.code);

	it('takes in every deckbuilding choice, on one card back', () => {
		const daisy = usableCards('01002');
		expect(daisy.has(code('Shrivelling', 0))).toBe(true);
		expect(daisy.has(code('Shrivelling', 3))).toBe(false);
		// Only her parallel back lets in level 0 Guardian cards.
		expect(daisy.has(code('Machete', 0))).toBe(false);
		expect(usableCards('01002', 'parallel').has(code('Machete', 0))).toBe(true);
		// Charlie Kane picks two classes of the five.
		const charlie = usableCards('09018');
		for (const name of ['Machete', 'Deduction', 'Switchblade', 'Shrivelling', 'Lucky!'])
			expect(charlie.has(code(name, 0)), name).toBe(true);
		// Akachi Onyele takes cards that use charges.
		expect(usableCards('03004').has(code('Archaic Glyphs', 3))).toBe(true);
	});

	it('takes a secondary class beside its own', () => {
		expect(secondaryClasses('01001')).toEqual(['seeker']);
		const roland = secondaryClassCards('01001');
		expect(roland.has(code('Deduction', 0))).toBe(true);
		expect(roland.has(code('Deduction', 2))).toBe(true);
		expect(roland.has(code('Pathfinder', 1))).toBe(true);
		expect(roland.has(code('Higher Education', 3))).toBe(false);
		expect(roland.has(code('Machete', 0))).toBe(false);
		expect(roland.has(code('Emergency Cache', 0))).toBe(false);
		// A choice of three, events and skills only.
		expect(secondaryClasses('06002')).toEqual(['rogue', 'mystic', 'survivor']);
		const mandy = secondaryClassCards('06002');
		expect(mandy.has(code('Lucky!', 0))).toBe(true);
		expect(mandy.has(code('Shrivelling', 0))).toBe(false);
		// The Edge of the Earth investigators: a few of level 0, and level 1 to 5.
		const daniela = secondaryClassCards('08001');
		expect(daniela.has(code('Lucky!', 0))).toBe(true);
		expect(daniela.has(code('Will to Survive', 3))).toBe(true);
		// Zoey Samaras's parallel back splashes Mystic cards that are not Blessed or a Charm.
		const parallel = splashableCards('02001', 'parallel');
		expect(parallel.has(code('Shrivelling', 0))).toBe(true);
		expect(parallel.has(code('Holy Rosary', 0))).toBe(false);
		expect(usableCards('02001', 'parallel').has(code('Holy Rosary', 0))).toBe(true);
		expect(parallel.has(code('Deduction', 0))).toBe(false);
		// Parallel Rex Murphy takes Cursed cards of any class, Fortune and Blessed ones only if Cursed.
		const rex = usableCards('02002', 'parallel');
		expect(rex.has(code('Promise of Power', 0))).toBe(true);
		expect(rex.has(code('Spirit of Humanity', 2))).toBe(true);
		expect(rex.has(code('Surprising Find', 1))).toBe(false);
		// Parallel Lola Hayes takes level 5 cards only if neutral.
		const lola = usableCards('03006', 'parallel');
		expect(lola.has(code('Deduction', 2))).toBe(true);
		expect(lola.has(code('The Eye of Truth', 5))).toBe(false);
		// Parallel Jenny Barnes takes Talents of other classes, not the permanent ones.
		const jenny = usableCards('02003', 'parallel');
		expect(jenny.has(code('Physical Training', 2))).toBe(true);
		expect(jenny.has(code('Studious', 3))).toBe(false);
		// On her own back Zoey only splashes.
		expect(secondaryClasses('02001')).toEqual([]);
	});

	it('takes the upgrades of a customizable card its boxes leave within the level', () => {
		const [axe, powerWord, grizzled] = ['Runic Axe', 'Power Word', 'Grizzled'].map((name) =>
			cardByCode(code(name, 0))!
		);
		const reducesDifficulty = hasTag('test-difficulty-reduce');
		const takes = (
			investigator: CardCode,
			card: Card,
			pred: (form: Card) => boolean = () => true
		) => (usableForms(investigator).get(card.code) ?? []).some(pred);
		// Nemesis reduces difficulty: 3 boxes, so level 2, and Zoey Samaras splashes only level 0.
		expect(anyForm(reducesDifficulty)(grizzled)).toBe(true);
		expect(takes('02001', grizzled)).toBe(true);
		expect(takes('02001', grizzled, reducesDifficulty)).toBe(false);
		expect(takes('02005', grizzled, reducesDifficulty)).toBe(true);
		// Heirloom makes the axe a Relic, for Ursula Downs.
		expect(takes('04002', axe)).toBe(true);
		expect(usableCards('04002').has(powerWord.code)).toBe(false);
		// Mercy heals, for Carolyn Fern and Vincent Lee, who may check other boxes beside it.
		expect(anyForm(healsHorror)(powerWord)).toBe(true);
		expect(takes('05001', powerWord, healsHorror)).toBe(true);
		expect(takes('09004', powerWord, healsDamage)).toBe(true);
		expect(takes('09004', powerWord, hasTag('c-automatic-damage'))).toBe(true);
		// A Weapon of level 1 or more is nothing for Carolyn Fern.
		expect(takes('05001', axe)).toBe(true);
		expect(takes('05001', axe, healsHorror)).toBe(false);
	});

	it('splashes only level 0 cards of other classes', () => {
		const zoey = splashableCards('02001');
		expect(zoey.has(code('Deduction', 0))).toBe(true);
		expect(zoey.has(code('Deduction', 2))).toBe(false);
		expect(zoey.has(code('Machete', 0))).toBe(false);
		expect(zoey.has(code('Emergency Cache', 0))).toBe(false);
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
	});

	it('lists every option of a choice, chosen or not', () => {
		const options = (code: string, parallel = false) =>
			choiceSets(code, parallel).map((s) => s.options.length);
		expect(options('01001', true)).toEqual([]);
		expect(options('06003')).toEqual([3]);
		// A class and a deck size.
		expect(options('06002')).toEqual([3, 3]);
		// Any two of the five classes.
		expect(options('09018')).toEqual([10]);
		// Wendy Adams's is on her parallel.
		expect(options('01005')).toEqual([]);
		expect(options('01005', true)).toEqual([3]);

		const [charlie] = choiceSets('09018', false);
		const counts = choiceCounts(charlie, [
			{ options: { classes: ['survivor', 'guardian'] }, decks: 2 }
		]);
		expect(counts).toHaveLength(10);
		expect(counts.filter((c) => c.decks)).toEqual([
			{ options: { classes: ['guardian', 'survivor'] }, decks: 2 }
		]);
	});

	it("counts the cards of a deck's extra deck, over its versions", () => {
		const acc = deckCareerAccumulator();
		const jim = deck('a', '02004', [{ slots: {} }, { slots: {} }]);
		// Vengeful Shade is no player card.
		jim.versions[0].meta = JSON.stringify({ extra_deck: '90053,01048,01033' });
		jim.versions[1].meta = JSON.stringify({ extra_deck: '90053,01033,01018' });
		acc.add(jim);
		const { decks, investigatorDecks } = acc.result();
		const spirits = ['01048', '01033', '01018'].map(canonCardCode).sort();
		expect(decks[0].extraDeck).toEqual(spirits);
		expect(investigatorDecks[0].extraDeck).toEqual(spirits.map((code) => ({ code, decks: 1 })));
		expect(decks[0].cards).toEqual([]);
	});

	it('reads a deck size written as text', () => {
		const acc = deckCareerAccumulator();
		const mandy = deck('a', '06002', [{ slots: {} }]);
		mandy.versions[0].meta = JSON.stringify({ deck_size_selected: '50' });
		acc.add(mandy);
		expect(acc.result().decks[0].options).toEqual({ deckSize: 50 });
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
			class: cls,
			decks,
			parallelDecks: 0,
			parallelFrontDecks: 0,
			parallelBackDecks: 0,
			...more
		}) as InvestigatorCareer;
	// Roland: 5 decks, 3 with a parallel side (front only, back only, both).
	const roland = career('01001', 'guardian', 5, {
		parallelDecks: 3,
		parallelFrontDecks: 2,
		parallelBackDecks: 2
	});

	it('counts promo, novella and reprint printings as the investigator', () => {
		const codes = investigatorUsage(null, null, [], false).map((e) => e.code);
		for (const reprint of ['98004', '98001', '98010', '99001', '01501', '90024'])
			expect(codes).not.toContain(reprint);
	});

	it('gives a parallel its own portrait, right after the original, with its front and back decks', () => {
		const entries = investigatorUsage(null, ofClass('guardian'), [roland], true);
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
			investigatorUsage(null, ofClass('guardian'), [roland], false).find((e) => e.code === '01001')
		).toMatchObject({ decks: 5 });
	});

	it('leaves out an untracked parallel, even one played', () => {
		const tracked = [Product.RevisedCoreSet];
		expect(investigatorUsage(tracked, null, [roland], true).some((e) => e.code === '90024')).toBe(
			false
		);
		expect(
			investigatorUsage([...tracked, Product.ParallelInvestigators], null, [], true).some(
				(e) => e.code === '90024'
			)
		).toBe(true);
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

	it('sizes played cards by decks, the scale set by the cards without a core printing', () => {
		const cell = (code: string, decks: number) => ({ code, decks }) as CardUsageCell;
		// 04236 has no core printing; 02158 has one, and its 40 decks are left out of the scale.
		const cut = usageTierCut([cell('04236', 9), cell('02158', 40)]);
		expect(cut).toBe(4);
		expect([1, 2, 4, 5, 40].map((d) => usageTier(d, cut))).toEqual([1, 2, 2, 3, 3]);
		expect(usageTierCut([cell('04236', 1)])).toBe(2);
		expect(usageTierCut([])).toBe(2);
	});

	it('lists every player card once, played when any printing ran', () => {
		const cells = playerCardUsage(stats(['01516']), null, null);
		expect(cells).toHaveLength(canonPlayerCards().filter((c) => isReleased(c.product)).length);
		expect(new Set(cells.map((c) => c.code)).size).toBe(cells.length);
		expect(cells.filter((c) => c.decks > 0).map((c) => c.code)).toEqual(['01516']);
		// The old Core Set printing of .45 Automatic counts as the Revised Core Set one.
		expect(cells.find((c) => c.code === canonCardCode('01016'))?.decks).toBe(2);
	});

	it('shows a reprint in every box it comes in, its decks shared, and never the old Core Set', () => {
		const cells = playerCardUsage(stats([canonCardCode('02308')]), null, null);
		// Aquinnah (3): Lost in Time and Space, reprinted in the Revised Core Set.
		const aquinnah = cells.find((c) => c.code === canonCardCode('02308'))!;
		expect(aquinnah.placements.map((p) => p.group)).toEqual([
			Product.RevisedCoreSet,
			Product.TheDunwichLegacyInvestigatorExpansion
		]);
		const blocks = cardUsageChapters(cells, 'product').flatMap((ch) => ch.blocks);
		const holding = blocks.filter((b) =>
			b.sections.some((s) => s.runs.some((r) => r.cells.some((c) => c.code === aquinnah.code)))
		);
		expect(holding.map((b) => b.key)).toEqual(aquinnah.placements.map((p) => p.group));
		expect(holding.every((b) => b.played >= 1)).toBe(true);
		expect(blocks.map((b) => b.key)).not.toContain(Product.CoreSet);
		expect(cells.every((c) => c.placements.every((p) => p.product !== Product.CoreSet))).toBe(true);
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

	it("lists a standalone's reward card while its product is owned, played or not", () => {
		// Aziza Steer, earned in Traces to Nowhere: bought for the card alone, it still counts.
		const rewards = (owned: Product[] | null) =>
			playerCardUsage({}, owned, null)
				.filter((c) => c.group === REWARD_CARDS_GROUP)
				.map((c) => c.code);
		const all = Object.values(Product).filter((p) => isReleased(p));
		expect(rewards(null)).toContain('73059');
		expect(rewards(all.filter((p) => p !== Product.TracesToNowhere))).not.toContain('73059');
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

describe('untracked products never leave a blank to fill', () => {
	const owned = [Product.RevisedCoreSet];
	const career = (code: string, cls: string) =>
		({ code, class: cls, decks: 1 }) as InvestigatorCareer;
	const names = (entries: { card: { name: string } }[]) => entries.map((e) => e.card.name);

	it('the roster holds the tracked investigators only, even when others were played', () => {
		const none = trackedInvestigatorRoster(owned, null, []);
		expect(names(none)).toContain('Roland Banks');
		expect(names(none)).not.toContain('Zoey Samaras');

		// Roland (tracked) and Zoey (Dunwich, untracked) were both played: only Roland is on it.
		const played = [career('01001', 'guardian'), career('02001', 'guardian')];
		const roster = trackedInvestigatorRoster(owned, null, played);
		expect(roster).toHaveLength(none.length);
		expect(names(roster)).not.toContain('Zoey Samaras');
		expect(playedOf(roster)).toBe(1);
		const guardians = trackedInvestigatorRoster(owned, ofClass('guardian'), played).length;
		expect(playedByClass(roster)[0]).toEqual({ cls: 'guardian', played: 1, total: guardians });
		const [chapterOne] = usageByClass(investigatorUsage(owned, null, played, false));
		expect(chapterOne.groups.find((g) => g.key === 'guardian')).toMatchObject({ played: 1 });
	});

	it('puts an investigator on the page of each skill of 4 or more, or on the other page', () => {
		const stats = (code: string) => dominantStats(cardByCode(code)!);
		expect(stats('01001')).toEqual(['combat']); // Roland Banks: 3 3 4 2
		expect(stats('11008')).toEqual(['willpower', 'intellect']); // Agatha Crane: 4 4 1 3
		expect(stats('03006')).toEqual(['other']); // Lola Hayes: 3 3 3 3
		for (const c of investigatorIdentities()) expect(stats(c.code).length).toBeGreaterThan(0);
		const willpower = trackedInvestigatorRoster(null, ofStat('willpower'), [
			career('11008', 'mystic')
		]);
		expect(willpower.every((r) => (r.card.skillWillpower ?? 0) >= 4)).toBe(true);
		expect(decksByClass(willpower)).toEqual([{ cls: 'mystic', decks: 1 }]);
	});

	it('owning everything lists every investigator', () => {
		expect(investigatorUsage(null, null, [], false)).toHaveLength(investigatorIdentities().length);
		expect(trackedInvestigatorRoster(null, null, []).length).toBeGreaterThan(
			trackedInvestigatorRoster(owned, null, []).length
		);
		expect(trackedInvestigatorRoster(null, null, [])).toHaveLength(investigatorIdentities().length);
	});

	it('the weakness pool holds the owned basic weaknesses, plus any drawn from elsewhere', () => {
		const pool = basicWeaknessPool(owned);
		expect(pool.map((c) => c.name)).toContain('Amnesia');
		expect(pool.map((c) => c.name)).not.toContain('Chronophobia'); // Dunwich
		const withDrawn = basicWeaknessPool(owned, ['02039']);
		expect(withDrawn.map((c) => c.name)).toContain('Chronophobia');
		expect(withDrawn).toHaveLength(pool.length + 1);
	});

	it('groups the weakness pool by chapter, then by product, each with its draws', () => {
		const pool = basicWeaknessPool(null);
		const draw = { code: canonCardCode('01096'), decks: 2, investigators: ['01001'] }; // Amnesia
		const chapters = weaknessChapters(pool, [draw], null);
		expect(chapters.map((ch) => ch.chapter)).toEqual([1, 2]);
		const [rcore] = chapters[0].groups;
		expect(rcore.key).toBe(Product.RevisedCoreSet);
		expect(rcore.drawn).toBe(1);
		expect(rcore.items.find((i) => i.code === draw.code)).toMatchObject({ count: 2 });
		const placed = chapters.flatMap((ch) => ch.groups.flatMap((g) => g.items.map((i) => i.code)));
		expect(new Set(placed).size).toBe(pool.length);
		// Amnesia is reprinted in the Chapter Two core set, so it shows there too.
		const amnesia = chapters.flatMap((ch) =>
			ch.groups.filter((g) => g.items.some((i) => i.code === draw.code)).map((g) => g.key)
		);
		expect(amnesia).toEqual([Product.RevisedCoreSet, Product.CoreSet2026]);
	});

	it('a card is owned when any printing is, and counted once', () => {
		const oldCore = trackedCanonCards([Product.CoreSet], null);
		// Emergency Cache, owned through the old Core Set, is its Revised Core Set printing.
		expect(oldCore.map((c) => c.code)).toContain('01588');
		const both = trackedCanonCards([Product.CoreSet, Product.RevisedCoreSet], null);
		expect(both.filter((c) => c.name === 'Emergency Cache' && !c.xp)).toHaveLength(1);
		expect(trackedCanonCards(owned, 'guardian').every((c) => c.cardClass?.class1)).toBe(true);
	});
});

describe('card views', () => {
	const stat = (decks: number, more: Partial<CardStat> = {}): CardStat => ({
		decks,
		bought: 0,
		...more
	});
	// Machete, Beat Cop (2), Emergency Cache, Magnifying Glass, Charisma, Rite of Seeking (4).
	const cardStats: Record<string, CardStat> = {
		'01520': stat(3),
		'01528': stat(1, { bought: 1 }),
		'01588': stat(2),
		'01530': stat(2),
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
		// Three purchases tie on one deck each: by name.
		expect(topBy(ranks, (r) => r.stat.bought, 5).map((r) => r.card.name)).toEqual([
			'Beat Cop',
			'Charisma',
			'Rite of Seeking'
		]);
	});

	it('counts purchases by level', () => {
		expect(purchasesByLevel(rankedCards(cardStats))).toEqual([0, 1, 1, 1, 0]);
	});

	it('groups the most-run assets by slot', () => {
		const slots = topBySlot(rankedCards(cardStats, { type: 'asset' }), 4);
		expect(slots.map((s) => s.slot)).toEqual([Slot.Hand, Slot.Arcane, Slot.Ally]);
		expect(slots[0].cards.map((r) => r.card.code)).toEqual(['01520', '01530']);
	});

	it('counts the owned cards ever run, a reprint under any printing', () => {
		const rcore = cardInsights(cardStats, [Product.RevisedCoreSet], null);
		expect(rcore.played).toBe(5); // all but Rite of Seeking (4), which is not owned
		expect(rcore.byClass.find((c) => c.cls === 'guardian')).toMatchObject({ played: 2 });
		expect(rcore.byClass.map((c) => c.cls)).toEqual([
			'guardian',
			'seeker',
			'rogue',
			'mystic',
			'survivor',
			'neutral'
		]);
		expect(rcore.byLevel.find((l) => l.level === 3)).toMatchObject({ played: 1 });
		expect(cardInsights(cardStats, [Product.RevisedCoreSet], 'seeker').played).toBe(1);
		// Charisma was run as its Revised Core Set printing; its 2026 printing lights too.
		const lit = productItems(Product.CoreSet2026, cardStats).items.filter(
			(i) => (i.iconCount ?? 0) > 0
		);
		expect(lit.map((i) => i.card.name)).toContain('Charisma');
	});

	it('narrows a ranking to the cards with a core printing, or to those without', () => {
		const nonCore = rankedCards(cardStats, { core: false }).map((r) => r.card.name);
		expect(nonCore).toEqual(['Rite of Seeking']);
		expect(rankedCards(cardStats, { core: true }).map((r) => r.card.name)).not.toContain(
			'Rite of Seeking'
		);
	});
});

describe('insight rows', () => {
	const decks: InsightDeck[] = [
		{ investigator: '01001', slots: { '01586': 1 }, cantripMax: 0 },
		{ investigator: '01002', slots: { '01587': 2 }, cantripMax: 0 }
	];
	const hasKnife = { label: () => 'Knife', pred: (d: InsightDeck) => !!d.slots['01586'] };

	it('counts the decks that meet a condition, or the rest of the lists', () => {
		const [used, notUsed] = insightRows([hasKnife, { ...hasKnife, not: true }], decks, 5, {
			decks: [],
			campaigns: true
		});
		expect(used).toMatchObject({ count: 1, total: 5, investigators: ['01001'] });
		// Three lists ran no tracked card at all: they did not use it either.
		expect(notUsed).toMatchObject({ count: 4, total: 5, investigators: ['01002'] });
	});

	it('opens the decks it counts, those the profile does not name as a number', () => {
		const deck = (id: string, withList = 1, campaign: object | null = {}) =>
			({ id, campaign, totals: { ...emptyDeckTotals(), withList } }) as DeckHistoryEntry;
		// 'c' ran no tracked card, 'd' has no list, 'h' is of a campaign that isn't listed.
		const history = [deck('a'), deck('b'), deck('c'), deck('d', 0), deck('h', 1, null)];
		const scanned = namedInsightDecks(
			[
				{ ...decks[0], id: 'a' },
				{ ...decks[1], id: 'b' },
				{ ...decks[0], id: 'h' }
			],
			history
		);
		expect(scanned.map((d) => d.id)).toEqual(['a', 'b', undefined]);
		const [used, notUsed] = insightRows([hasKnife, { ...hasKnife, not: true }], scanned, 4, {
			decks: history,
			campaigns: true
		});
		expect(used.count).toBe(2);
		expect(used.decks()).toMatchObject({ listed: [{ id: 'a' }], hidden: 1 });
		expect(notUsed.count).toBe(2);
		expect(notUsed.decks()).toMatchObject({ listed: [{ id: 'b' }, { id: 'c' }], hidden: 0 });
	});
});

describe('deck views', () => {
	const listed = (id: string, size: number, xp = 0): DeckHistoryEntry =>
		({
			id,
			xp,
			upgrades: 0,
			campaign: { title: id, campaignCode: 'notz', difficulty: 'standard', playerCount: 1 },
			totals: { ...emptyDeckTotals(), withList: size ? 1 : 0, size }
		}) as DeckHistoryEntry;

	it('averages the commit icons over the lists', () => {
		const totals = {
			...emptyDeckTotals(),
			withList: 2,
			size: 60,
			commitIcons: [10, 20, 30, 40, 5] as [number, number, number, number, number]
		};
		expect(commitIcons(totals)[3]).toEqual({ icon: 'agility', count: 20 });
		expect(perList(5, emptyDeckTotals())).toBeNull();
	});

	it('lists the decks behind a count, the rest of it unnamed', () => {
		const ran = (id: string, cards: string[]) => ({ ...listed(id, 30), cards });
		const decks = [ran('a', ['01520']), ran('b', ['01589']), ran('c', ['01520']), ran('h', [])];
		const running = countedDecks({ decks, campaigns: true }, 4, (d) => d.cards.includes('01520'));
		expect(running).toMatchObject({
			listed: [{ id: 'a' }, { id: 'c' }],
			hidden: 2
		});
	});

	it('lists the decks of listed campaigns and counts the rest', () => {
		const hidden = { ...listed('h', 30), campaign: null };
		const standalone = { ...listed('s', 30), campaign: null, source: 'standalone' as const };
		expect(deckListing([listed('a', 30), hidden, standalone])).toMatchObject({
			hidden: 1,
			standalone: 1,
			listed: [{ id: 'a' }]
		});
	});
});

describe('Vicious Blow and Deduction', () => {
	const version = (sequenceIndex: number, entries: [string, number][]): DeckVersionSlots => ({
		sequenceIndex,
		entries,
		xpSpent: null,
		customizations: {}
	});
	const chain = (...lists: [string, number][][]) =>
		chainFootprint(
			lists.map((entries, i) => version(i, entries)),
			new Set(),
			[]
		);

	it('counts Level 0 only; an upgrade to Level 2 keeps the card rather than removing it', () => {
		const [vb] = eligibilityTargetsOf(['viciousBlow']);
		const l0 = vb.usedCodes[0];
		const l2 = vb.keptCodes.find((c) => !vb.usedCodes.includes(c))!;
		expect(eligibilityTargets().map((t) => t.id)).toEqual([
			'viciousBlow',
			'deduction',
			'magnifyingGlass',
			'milanDorothy',
			'shrivelling',
			'cosmicFlame',
			'wardOfProtection',
			'arcaneInitiate',
			'luckyCigaretteCase',
			'pickpocketingStickyFingers',
			'luckyTimelyIntervention',
			'lookWhatIFound',
			'physicalTraining',
			'hyperawareness',
			'hardKnocks',
			'arcaneStudies',
			'digDeep',
			'endurance',
			'sharpRhetoric',
			'silverTongue',
			'spiritualIntuition',
			'levelheaded'
		]);
		// Lucky! and Timely Intervention are one check: either card uses it.
		const [staple] = eligibilityTargetsOf(['luckyTimelyIntervention']);
		expect(staple.name).toBe('Lucky! / Timely Intervention');
		expect(staple.usedCodes).toEqual(expect.arrayContaining(['01580', '12081']));
		// The 2026 Lucky Cigarette Case counts with The Forgotten Age's and the starter deck's.
		const [caseL0] = eligibilityTargetsOf(['luckyCigaretteCase']);
		expect(caseL0.usedCodes).toEqual(expect.arrayContaining(['04107', '12044', '60308']));
		// Arcane Initiate counts Marie Lambeau's printing, and its Level 3 upgrade keeps it.
		const [initiate] = eligibilityTargetsOf(['arcaneInitiate']);
		expect(initiate.usedCodes).toContain('60455');
		expect(initiate.keptCodes).toContain('03271');
		// Magnifying Glass (1) is its upgrade: a deck that went to it kept the card.
		const [glass] = eligibilityTargetsOf(['magnifyingGlass']);
		expect(glass.usedCodes).toEqual(expect.arrayContaining(['01530', '12034']));
		expect(glass.keptCodes).toContain('01540');
		const acc = eligibilityAccumulator();
		const roland = { investigatorCode: '01001', alternateBackCode: null };
		const treated = [
			chain([[l0, 2]], [[l2, 2]]), // upgraded
			chain([[l0, 2]], []),
			chain([[l2, 2]]) // only Level 2: not Level 0
		].map((c) => acc.add(roland, c).viciousBlow);
		expect(treated).toEqual(['kept', 'removed', 'notUsed']);
		expect(acc.result().viciousBlow).toMatchObject({ canUse: 3, used: 2, notUsed: 1, removed: 1 });
	});

	it('counts a multi-class card by every class its investigator can take it through', () => {
		const access = multiClassAccessAccumulator();
		const add = (code: string, cards: string[], meta?: string) =>
			access.add(
				{ investigatorCode: code, alternateBackCode: null },
				{ ...chain(cards.map((c): [string, number] => [c, 1])), meta }
			);
		const student = getAllCards().find((c) => c.name === 'Medical Student')!.code; // Guardian / Seeker
		const hammer = getAllCards().find((c) => c.name === 'Sledgehammer' && c.xp === 0)!.code;
		const hammer4 = getAllCards().find((c) => c.name === 'Sledgehammer' && c.xp === 4)!.code;
		// Roland Banks takes Guardian 0-5 and Seeker 0-2.
		expect(add('01001', [student])[student]).toEqual(['guardian', 'seeker']);
		// Daisy Walker takes Seeker 0-5 and Mystic 0-2.
		expect(add('01002', [student])[student]).toEqual(['seeker']);
		// "Skids" O'Toole takes Guardian 0-2: not a level 4 Guardian / Survivor card.
		expect(add('01003', [hammer])[hammer]).toEqual(['guardian']);
		expect(add('01003', [hammer4])[hammer4]).toBeUndefined();
		// Kymani Jones takes it as a Tool.
		expect(add('09008', [hammer])).toEqual({});
		// Zoey Samaras takes level 0 of any class, up to five.
		expect(add('02001', [student])[student]).toEqual(['guardian', 'seeker']);
		expect(access.result()[student]).toEqual({ guardian: 2, seeker: 3 });
	});

	it('calls out skipping Vicious Blow and Deduction only at 4 or more combat or intellect', () => {
		const [blow] = eligibilityTargetsOf(['viciousBlow']);
		const acc = eligibilityAccumulator();
		const roland = { investigatorCode: '01001', alternateBackCode: null }; // 4 combat, 3 intellect
		const skids = { investigatorCode: '01003', alternateBackCode: null }; // 3 combat, 3 intellect
		const daisy = { investigatorCode: '01002', alternateBackCode: null }; // 5 intellect
		const treated = [roland, skids, daisy].map((inv) => acc.add(inv, chain([])).viciousBlow);
		// Skids could take it but isn't called out; Daisy can't take it.
		expect(treated).toEqual(['notUsed', undefined, undefined]);
		acc.add(skids, chain([[blow.usedCodes[0], 2]])); // using it counts whatever the combat
		expect(acc.result().viciousBlow).toMatchObject({
			canUse: 3,
			used: 1,
			notUsed: 1,
			notUsedOf: 1,
			notUsedInvestigators: ['01001']
		});
		expect(acc.result().deduction).toMatchObject({ canUse: 2, notUsed: 1, notUsedOf: 1 });
		// A check that asks for no strength calls out every deck that could take it.
		const { lookWhatIFound } = acc.result();
		expect(lookWhatIFound.notUsedOf).toBe(lookWhatIFound.canUse);
	});

	it('counts Shrivelling only over investigators with 4 or more willpower', () => {
		const [shrivelling] = eligibilityTargetsOf(['shrivelling']);
		const acc = eligibilityAccumulator();
		const agnes = { investigatorCode: '01004', alternateBackCode: null }; // 5 willpower
		const diana = { investigatorCode: '05004', alternateBackCode: null }; // 1 willpower
		acc.add(agnes, chain([[shrivelling.usedCodes[0], 2]]));
		acc.add(diana, chain([[shrivelling.usedCodes[0], 2]]));
		expect(acc.result().shrivelling).toMatchObject({ canUse: 1, used: 1 });
		// Ward of Protection asks for no willpower: both decks count.
		const [ward] = eligibilityTargetsOf(['wardOfProtection']);
		const all = eligibilityAccumulator();
		all.add(agnes, chain([[ward.usedCodes[0], 2]]));
		all.add(diana, chain([[ward.usedCodes[0], 2]]));
		expect(all.result().wardOfProtection).toMatchObject({ canUse: 2, used: 2 });
	});
});

describe('spotlight cards', () => {
	it('lists every printing of each card', () => {
		const all = [
			...coreNeutralL0Cards(),
			...charismaRelicCards(),
			...coreAllyL0Cards(),
			...coreCantripCards(),
			...desperateCards(),
			...innateCards(),
			...coreNeutralSkillUpgradeCards(),
			...eligibilityTargets().flatMap((t) => t.spotlights)
		];
		for (const s of all)
			for (const code of s.codes)
				for (const p of cardPrintings(code)) expect(s.codes, s.name).toContain(p.code);
		// Charisma and Relic Hunter were first printed in The Dunwich Legacy.
		expect(charismaRelicCards().flatMap((s) => s.codes)).toEqual(
			expect.arrayContaining(['02157', '02158'])
		);
	});

	it('counts a deck that swapped printings once', () => {
		const acc = deckCareerAccumulator();
		acc.add(deck('a', '01001', [{ slots: { '02158': 1 } }, { slots: { '01694': 1 } }]));
		const [charisma] = spotlightTiles(charismaRelicCards(), acc.result().cardStats);
		expect(charisma).toMatchObject({ card: { name: 'Charisma' }, count: 1 });
	});
});

describe('core set allies', () => {
	const codesOf = (spotlights: { name: string; codes: string[] }[], name: string) =>
		spotlights.find((s) => s.name === name)!.codes;

	it('lists every Level 0 core ally', () => {
		const allies = coreAllyL0Cards();
		// Each is one card of the grid, whatever its printings.
		expect(canonPlayerCards().filter(isCoreAllyL0)).toHaveLength(allies.length);
		expect(allies.map((s) => s.name)).toEqual(
			expect.arrayContaining(['Beat Cop', 'Stray Cat', 'Bodyguard', 'Aleksey Saburov'])
		);
		expect(allies.map((s) => s.name)).not.toContain('Lita Chantler'); // a story asset
		expect(codesOf(allies, 'Arcane Initiate')).toContain('60455'); // Marie Lambeau's
		expect(codesOf(allies, 'Laboratory Assistant')).toContain('02020'); // the Dunwich printing
	});
});

describe('used share', () => {
	const of = (played: number, total: number, awards = COVERAGE_AWARDS) => {
		const s = { played, total };
		return [sharePercent(s), coverageAward(s, awards)];
	};
	it('awards 75%, 90% and every one, never rounding up to them', () => {
		expect(of(0, 0)).toEqual([0, null]);
		expect(of(29, 100)).toEqual([29, null]);
		expect(of(746, 1000)).toEqual([74, null]);
		expect(of(3, 4)).toEqual([75, 75]);
		expect(of(899, 1000)).toEqual([89, 75]);
		expect(of(9, 10)).toEqual([90, 90]);
		expect(of(466, 468)).toEqual([99, 90]);
		expect(of(5, 5)).toEqual([100, 100]);
	});
	it('gives the highest award that is turned on', () => {
		expect(of(5, 5, [75, 90])).toEqual([100, 90]);
		expect(of(9, 10, [75, 100])).toEqual([90, 75]);
		expect(of(9, 10, [100])).toEqual([90, null]);
		expect(of(5, 5, [])).toEqual([100, null]);
	});
});

describe('card type filters', () => {
	const card = (code: string) => cardByCode(code)!;
	it('reads an asset by its slot or its trait', () => {
		expect(isAlly(card('01518'))).toBe(true); // Beat Cop
		expect(isAlly(card('01516'))).toBe(false); // .45 Automatic
		expect(typeWithTrait(CardType.Asset, 'firearm')(card('01516'))).toBe(true);
		expect(hasSlot(Slot.Hand)(card('01516'))).toBe(true);
		// An event is never an asset of a slot or trait.
		expect(typeWithTrait(CardType.Asset, 'supply')(card('01588'))).toBe(false); // Emergency Cache
		expect(typeWithTrait(CardType.Event, 'supply')(card('01588'))).toBe(true);
	});
	it('reads an event by its keyword or the action of its ability', () => {
		const fight = eventWithAction(BasicAction.Fight);
		expect(fight(card('01551'))).toBe(true); // Backstab
		expect(fight(card('12055'))).toBe(true); // Decisive Strike, "<b>Fight</b> ([combat])"
		expect(fight(card('04104'))).toBe(false); // Marksmanship, played when you Fight
		expect(fight(card('01516'))).toBe(false); // .45 Automatic is not an event
		expect(isFastEvent(card('04104'))).toBe(true);
		expect(isFastEvent(card('01551'))).toBe(false);
	});
	it("puts every card in one of the class pages' three level bands", () => {
		const bands = [levelBetween(0, 0), levelBetween(1, 2), levelBetween(3, 5)];
		for (const c of getAllCards().filter(cardUtils.deckbuildingPlayerCardsFilter))
			expect(bands.filter((has) => has(c)).length, c.name).toBe(1);
		expect(bands[0](card('01588'))).toBe(true); // Emergency Cache
		expect(bands[2](card('01694'))).toBe(true); // Charisma
	});
	it('counts every level of the resource talents once, whatever the printing', () => {
		const talents = canonPlayerCards().filter(isResourceTalent);
		expect(talents).toHaveLength(43);
		expect(new Set(talents.map((c) => c.name)).size).toBe(19);
		// No other card of these names is left out.
		const names = new Set(talents.map((c) => c.name));
		expect(canonPlayerCards().filter((c) => names.has(c.name))).toHaveLength(talents.length);
	});
	it('knows the cards that search for bonded cards, not the bonded cards', () => {
		const found = canonPlayerCards().filter(searchesBonded);
		// Every level and version of 18 cards.
		expect(found).toHaveLength(27);
		expect(searchesBonded(card('05313'))).toBe(true); // Hallowed Mirror
		expect(searchesBonded(card('05314'))).toBe(false); // Soothing Melody
	});
	it('reads traits whole', () => {
		expect(hasTrait('cursed')(card('11122'))).toBe(false); // Sacred Oath, for Cursed investigators
		expect(hasTrait('blessed', 'cursed')(card('07110'))).toBe(true); // Sacred Covenant
		expect(hasTrait('cursed')(card('07110'))).toBe(false);
	});
	it('tells Spell assets apart by their action', () => {
		const fight = spellAssetWithAction(BasicAction.Fight);
		expect(fight(card('01060'))).toBe(true); // Shrivelling
		expect(fight(card('02028'))).toBe(false); // Rite of Seeking, an Investigate
		expect(spellAssetWithAction(BasicAction.Investigate)(card('02028'))).toBe(true);
		expect(fight(card('01020'))).toBe(false); // Machete, no Spell
	});
	it('reads healing from the tags', () => {
		const heals = (code: string) => [healsDamage(card(code)), healsHorror(card(code))];
		expect(heals('01035')).toEqual([true, false]); // Medical Texts
		expect(heals('01019')).toEqual([true, true]); // First Aid
		expect(heals('01088')).toEqual([false, false]); // Emergency Cache
		// Paying off healing is not healing.
		expect(heals('60257')).toEqual([false, false]); // Private Practice
	});
	it('finds the series of a product by what its cards are', () => {
		const codes = (has: (c: Card) => boolean) =>
			canonPlayerCards()
				.filter(has)
				.map((c) => c.code)
				.sort();
		expect(codes(isTarot)).toHaveLength(15);
		expect(isTarot(card('05283'))).toBe(true); // Anna Kaslow
		// Five multi-class assets and two upgrades of each.
		expect(codes(isCircleUndoneMultiClass)).toEqual([
			...['05115', '05116', '05117', '05118', '05119'],
			...['05186', '05187', '05188', '05189', '05190'],
			...['05191', '05192', '05193', '05194', '05195']
		]);
	});
	it("counts a specialist card on the rows of its users' traits", () => {
		const onTheirHeels = getAllCards().find((c) => c.name === 'On Their Heels')!;
		// Roland Banks is Agency and Detective.
		const usage = { [onTheirHeels.code]: { '01001': 2 } };
		const matrix = specialistMatrix(usage, [card('01001'), card('01002')], null);
		const decksOn = (trait: string) =>
			matrix.traits.find((t) => t.trait === trait)?.cards.find((c) => c.card === onTheirHeels)
				?.decks;
		expect(decksOn('detective')).toBe(2);
		expect(decksOn('hunter')).toBe(0);
		expect(matrix.investigators).toEqual({ played: 1, total: 2 });
		expect(matrix.cards).toEqual({ played: 1, total: specialistCards().length });

		const rolands = specialistsFor(card('01001'), usage, null);
		expect(rolands.find((s) => s.card === onTheirHeels)?.decks).toBe(2);
		// The others of his traits show too, unused.
		expect(rolands.length).toBeGreaterThan(1);
		expect(rolands.filter((s) => s.card !== onTheirHeels).every((s) => s.decks === 0)).toBe(true);
		// Daisy Walker can't include it.
		expect(specialistsFor(card('01002'), usage, null).some((s) => s.card === onTheirHeels)).toBe(
			false
		);
	});
	it('reads a resource cost, never an X or a missing one', () => {
		expect(costsBetween(0, 2)(card('01588'))).toBe(true); // Emergency Cache, 0
		expect(costsBetween(3, 3)(card('01516'))).toBe(false); // .45 Automatic, 4
		expect(costsBetween(4, Infinity)(card('01516'))).toBe(true);
		expect(costsBetween(0, Infinity)(card('01694'))).toBe(false); // Charisma, permanent
	});
});
