import { BasicAction, CardType, Product, Slot } from '@5argon/arkham-kohaku';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { baseFamilyOf, familyOf } from '$lib/campaign/records/campaign-family';
import { mergeStandaloneUsage } from '$lib/campaign/outcomes/standalone-usage';
import type { RewardUnlock } from '$lib/campaign/rewards/rewards';
import { challengeFor } from '$lib/campaign/profile/widgets/standalone/layout';
import { standaloneKey, type StandalonePageBlob } from '$lib/campaign/standalones/define';
import type { StandaloneRules } from '$lib/campaign/standalones/rules';
import { standaloneDifficulties } from '$lib/campaign/standalones/standalone-difficulties';
import { STANDALONE_RULES } from '$lib/campaign/standalones/rules-registry';
import type { Challenge, ChallengeBlob } from '$lib/campaign/standalones/side/challenges';
import { cardByCode } from '$lib/card-data';
import {
	isCoreAllyL0,
	costsBetween,
	eventWithAction,
	hasSlot,
	insightRows,
	isAlly,
	isExceptional,
	isExile,
	isMyriad,
	searchesBonded,
	isFastEvent,
	isLevel,
	isPermanent,
	isSkillCard,
	levelBetween,
	isMultiClass,
	spellAssetWithAction,
	spellEventAction,
	spellEventWithAction,
	spellAssetAction,
	gainsResources,
	givesPassiveBoost,
	ofCardType,
	isActionCountPayoff,
	isHurtPayoff,
	worksWithBless,
	discardsFromHand,
	worksWithCurse,
	givesDiscount,
	hasTrait,
	covenantCards,
	trackedSpotlights,
	maskCards,
	multiClassTalents,
	synergyCards,
	footwearCards,
	typeWithTrait,
	type EligibilityCardId,
	type SpotlightCard,
	healsDamage,
	healsHorror,
	healsAny,
	supportsAssets,
	supportsEvents,
	supportsSkills,
	upgradesRevisedCoreCard,
	isEvadePayoff,
	isResourceTalent,
	isTarot,
	isCircleUndoneMultiClass
} from '$lib/campaign/utils/card-filters';
import { hasTag, isTabooForm } from '$lib/campaign/utils/card-tags';
import { anyForm, decksRespected, upgradesWhere } from '$lib/campaign/utils/card-forms';
import {
	accessOf,
	allOf,
	anyOf,
	type CardFilter,
	oneOf,
	ruleOf
} from '$lib/campaign/utils/card-query';
import { isForbidden, isTabooCheaper, isTabooCostlier } from '$lib/campaign/utils/taboo';
import { ILLUSTRATORS, type Illustrator } from '$lib/campaign/utils/illustrators';
import { isCardTracked } from '$lib/campaign/utils/ownership';
import type { ClearGridRow } from '$lib/campaign/outcomes/clear-status';
import { standaloneTiles, type StandaloneTile } from '$lib/campaign/outcomes/standalone-overview';
import type { StandaloneGroup } from '$lib/campaign/standalones/standalone-product';
import { trackedProductList } from '$lib/campaign/utils/ownership';
import StandaloneCalendar from '../standalones/StandaloneCalendar.svelte';
import StandalonesOutcomes from '../standalones/StandalonesOutcomes.svelte';
import StandalonesOverview from '../standalones/StandalonesOverview.svelte';
import { campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { campaignCodeForFamily } from '$lib/components/campaign/campaign-identity';
import type { ProfilePayload } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import {
	campaignsShown,
	decksOnBack,
	decksOnFront,
	deckSource,
	ownedParallel,
	ranOnBack,
	ranOnFront,
	ranWith,
	upgradesOfCode,
	type UpgradesOf
} from './deck-source';
import { pageProducts } from './tracked-chapter';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';
import AllAchievements from '../campaigns/AllAchievements.svelte';
import DeadlyWeaknessesView from '../cards/DeadlyWeaknessesView.svelte';
import TraumaTallyView from '../campaigns/TraumaTallyView.svelte';
import WinLossRecordView from '../campaigns/WinLossRecordView.svelte';
import ProfileAchievements from '../campaigns/campaign/ProfileAchievements.svelte';
import ResolutionCoverage from '../campaigns/campaign/ResolutionCoverage.svelte';
import ScenarioXpView from '../campaigns/campaign/ScenarioXpView.svelte';
import SingleCampaignSummary from '../campaigns/campaign/SingleCampaignSummary.svelte';
import SpecialInteractions from '../campaigns/campaign/SpecialInteractions.svelte';
import CardInsightsView from '../cards/CardInsightsView.svelte';
import CardSpotlightView from '../cards/CardSpotlightView.svelte';
import CardUtilizationView, { type CardKinds } from '../cards/CardUtilizationView.svelte';
import CharismaRelicView from '../cards/core/CharismaRelicView.svelte';
import CoreSetUsedOnceView from '../cards/core/CoreSetUsedOnceView.svelte';
import MultiClassAccessView from '../cards/class/MultiClassAccessView.svelte';
import SpecialistCardsView from '../cards/extra/SpecialistCardsView.svelte';
import CustomizableCardsView from '../cards/keywords/CustomizableCardsView.svelte';
import CardEligibilityView from '../cards/CardEligibilityView.svelte';
import CardRankColumnsView from '../cards/CardRankColumnsView.svelte';
import { SPOTLIGHT_WIDGETS } from '../cards/spotlight-widgets';
import CalendarTimeline from '../home/CalendarTimeline.svelte';
import CampaignClearGrid from '../home/CampaignClearGrid.svelte';
import UltimatumsBoonsView from '../home/UltimatumsBoonsView.svelte';
import RefractionsView from '../campaigns/campaign/RefractionsView.svelte';
import CampaignOverview from '../home/CampaignOverview.svelte';
import CampaignsPlayedView from '../home/CampaignsPlayedView.svelte';
import StandaloneUsageView from '../home/StandaloneUsageView.svelte';
import RewardCards from '../rewards/RewardCards.svelte';
import StandaloneDeckXp from '../standalones/StandaloneDeckXp.svelte';
import StandaloneOverview from '../standalones/StandaloneOverview.svelte';
import StandalonePlays from '../standalones/StandalonePlays.svelte';
import StandaloneReward from '../standalones/StandaloneReward.svelte';
import StandaloneSources from '../standalones/StandaloneSources.svelte';
import StandaloneCards from '../standalones/StandaloneCards.svelte';
import StandalonesCards from '../standalones/StandalonesCards.svelte';
import { pageCards, standaloneCardGroups } from '$lib/campaign/standalones/standalone-cards';
import StandaloneEndings from '../standalones/StandaloneEndings.svelte';
import ChallengeScore from '../standalones/side/ChallengeScore.svelte';
import { standaloneText } from '../standalones/side/text';
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import {
	PLAYER_CLASSES,
	canonCardCode,
	canonInvestigator,
	canonPlayerCards,
	hasCorePrinting,
	investigatorName,
	type PlayerCardType
} from '$lib/campaign/decks/card-identity';
import {
	basicWeaknessPool,
	cardInsights,
	countStats,
	decksWith,
	trackedCanonCards,
	topBySlot,
	productItems,
	rankedCards,
	type CardRank,
	ranksByType,
	utilizationItems,
	weaknessChapters
} from '$lib/campaign/decks/card-views';
import {
	parallelChangesSpecialists,
	specialistsOnFront,
	type CardFront
} from '$lib/campaign/decks/specialists';
import { illustratorItems } from '$lib/campaign/decks/illustrator-views';
import { usableCards, type CardBack } from '$lib/campaign/decks/deck-access';
import { choiceSets } from '$lib/campaign/decks/deck-choices';
import {
	careerOf,
	countedDecks,
	deckListing,
	decksOf,
	scopedSums,
	type CountedDecks,
	type DeckScope
} from '$lib/campaign/decks/deck-views';
import {
	ofClass,
	ofStat,
	trackedInvestigatorRoster,
	type InvestigatorFilter
} from '$lib/campaign/decks/investigator-views';
import CardSlotsView from '../cards/CardSlotsView.svelte';
import BasicWeaknessesView from '../cards/BasicWeaknessesView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import CardSetView from '../cards/CardSetView.svelte';
import CardStaplesView from '../cards/CardStaplesView.svelte';
import XpSpendingView from '../cards/XpSpendingView.svelte';
import InvestigatorCareerView from '../investigators/InvestigatorCareerView.svelte';
import InvestigatorUsageView from '../investigators/InvestigatorUsageView.svelte';
import InvestigatorVersionsView from '../investigators/InvestigatorVersionsView.svelte';
import InvestigatorDeathInsanityView from '../investigators/InvestigatorDeathInsanityView.svelte';
import InvestigatorEpicCampaignView from '../investigators/InvestigatorEpicCampaignView.svelte';
import InvestigatorTraumaView from '../investigators/InvestigatorTraumaView.svelte';
import InvestigatorDecksView from '../investigators/detail/InvestigatorDecksView.svelte';
import InvestigatorHeaderView from '../investigators/detail/InvestigatorHeaderView.svelte';

/** How many rows the lists without a count option show. */
const PER_SLOT = 3;

/** The slot's item count, else the fallback its definition declares. */
function count(c: RenderContext): number {
	if (typeof c.slot.config?.count === 'number') return c.slot.config.count;
	const option = c.def.config?.find((o) => o.kind === 'count');
	return option?.kind === 'count' ? option.fallback : 0;
}

/** Whether a family is in the chapter; every family when no chapter is given. Chapter One includes
 *  its Return-to boxes. */
function inChapter(family: string, chapter?: 1 | 2): boolean {
	if (chapter === undefined) return true;
	const group = campaignGroupOf(campaignCodeForFamily(family));
	return chapter === 2
		? group === 'chapterTwo'
		: group === 'chapterOne' || group === 'chapterOneReturnTo';
}

/** Whether the profile shows which ending of a campaign is a win; the widgets made of wins are left
 *  out without it. */
const campaignOutcomesShown = (c: RenderContext) => c.payload.settings.showCampaignOutcomes;

/** Every tracked campaign has a page, played or not. */
const campaignPages = (c: RenderContext): Set<string> =>
	new Set(c.payload.clearGrid.map((r) => r.family));

/** The campaign clear grid, of one chapter or both: which endings each campaign reached at each
 *  difficulty. It stays when the profile hides campaign outcomes, its endings numbered, so the
 *  coverage of campaigns and endings still shows. */
function clearGrid(chapter?: 1 | 2): WidgetRenderer {
	const inChapterRow = (r: ClearGridRow) => inChapter(r.family, chapter);
	return {
		...widget(CampaignClearGrid, (c) => ({
			grid: c.slice(c.payload.clearGrid).filter(inChapterRow),
			trackedDifficulties: c.payload.settings.trackedDifficulties,
			endings: c.slice(c.payload.endings),
			pageFamilies: campaignPages(c)
		}))
	};
}

/** The scenarios the Standalones home page lists: those played (in Standalone Mode alone when the
 *  switch says so) and the tracked ones not played yet. */
const tilesOf = (c: RenderContext): StandaloneTile[] =>
	standaloneTiles(
		c.modeOnly ? c.payload.standaloneModeOnly : c.payload.standalones,
		trackedProductList(c.payload.settings.untrackedProducts),
		c.payload.settings.trackChallenges,
		!c.modeOnly
	);

/** The standalone tiles under their summary; titled with the scenarios won out of those listed,
 *  unless the profile hides campaign outcomes. */
const standalonesOverview: WidgetRenderer = widget(
	StandalonesOverview,
	(c) => ({ tiles: tilesOf(c), trackedDifficulties: c.payload.settings.trackedDifficulties }),
	(c) => {
		if (!c.payload.settings.showCampaignOutcomes) return m.widget_standalones_overview();
		const tiles = tilesOf(c);
		const won = tiles.filter((t) => (t.stat?.won ?? 0) > 0).length;
		return m.framework_title_standalones_overview({ won, total: tiles.length });
	}
);

/** One group's resolutions reached per difficulty; left out when nothing of the group is tracked. */
function standalonesOutcomes(group: StandaloneGroup): WidgetRenderer {
	const tiles = (c: RenderContext) => tilesOf(c).filter((t) => t.group === group);
	return {
		...widget(StandalonesOutcomes, (c) => ({
			tiles: tiles(c),
			trackedDifficulties: c.payload.settings.trackedDifficulties
		})),
		skip: (c) => !c.payload.settings.showCampaignOutcomes || !tiles(c).length
	};
}

/** The decklists every share of the page is out of. */
const lists = (c: RenderContext): number => c.payload.deckCareer.totals.withList;

export const utilization = (c: RenderContext, predicate: (card: Card) => boolean) => ({
	...utilizationItems(predicate, cardStatsOf(c), pageProducts(c), c.classFilter),
	decksRunning: decksRunning(c, upgradesWhere(predicate))
});

/** The page's class, as BuildQL. */
const classScope = (c: RenderContext): string | null =>
	c.classFilter ? oneOf('cls', [c.classFilter]) : null;

/** Every owned card matching `predicate`, lit by use; on an investigator's page, by their decks. A
 *  predicate that says itself in BuildQL makes it a search on arkham.build. */
const cardUtilization = (
	predicate: CardFilter,
	kinds?: () => CardKinds,
	scanRows?: number
): WidgetRenderer => ({
	cards: () =>
		new Set(
			canonPlayerCards()
				.filter(anyForm(predicate))
				.map((c) => c.code)
		),
	rule: () => ruleOf(null, predicate),
	choices: () => kinds?.().choices ?? [],
	...widget(CardUtilizationView, (c) => ({
		...utilization(c, predicate),
		oneClass: !!c.classFilter,
		kinds: kinds?.(),
		scanRows
	})),
	// Read when the widget renders: whether the query says its cards exactly can depend on the profile's
	// taboo setting.
	search: (c) => (predicate.buildQl ? { scope: classScope(c), query: predicate.buildQl } : null)
});

/** The same, as full scans while the owned cards fit in two rows at the widget's width, and as icons
 *  once a new product, more products owned or a narrower screen make them more. */
const cardScanUtilization = (predicate: CardFilter): WidgetRenderer =>
	cardUtilization(predicate, undefined, 2);

/** The same for a series of one product, in card number order. */
const seriesUtilization = (predicate: (card: Card) => boolean) =>
	widget(CardUtilizationView, (c) => ({ ...utilization(c, predicate), byNumber: true }));

const isNotAlly = (card: Card): boolean => !isAlly(card);

/** The non-core cards of a type the decks ran, per class; only those meeting `pred`. */
/** The ranks of the cards meeting `pred` in any form, each counting only the decks that held a form
 *  that does: Makeshift Trap is a Fast event only for the decks that unlocked Simple. */
const ranksWhere = (ranks: CardRank[], pred: (card: Card) => boolean): CardRank[] => {
	const upgradesOf = upgradesWhere(pred);
	const matches = anyForm(pred);
	return ranks.flatMap((r) => {
		if (!matches(r.card)) return [];
		const decks = decksWith(r.stat, upgradesOf(r.card));
		return decks ? [{ ...r, stat: { ...r.stat, decks } }] : [];
	});
};

const ranksByClass = (type: PlayerCardType, pred: (card: Card) => boolean = () => true) =>
	widget(CardRankColumnsView, (c) => ({
		groups: PLAYER_CLASSES.map((cls) => ({
			key: cls,
			cls,
			label: m.shared_class({ class: cls }),
			ranks: ranksWhere(rankedCards(c.payload.cardStats, { cls, type, core: false }), pred)
		})),
		count: count(c),
		decksRunning: decksRunning(c, upgradesWhere(pred))
	}));

const COSTS = [
	{ key: 'low', label: () => m.cards_cost_range({ from: 0, to: 2 }), has: costsBetween(0, 2) },
	{ key: 'three', label: () => m.cards_cost({ cost: 3 }), has: costsBetween(3, 3) },
	{ key: 'high', label: () => m.cards_cost_over({ cost: 4 }), has: costsBetween(4, Infinity) }
];

/** The non-core cards of a type (or every type) the decks ran, per resource cost; only those meeting
 *  `pred`, and on a class's page only that class's. */
const ranksByCost = (type: PlayerCardType | null, pred: (card: Card) => boolean = () => true) =>
	widget(CardRankColumnsView, (c) => {
		const ranks = ranksWhere(
			rankedCards(c.payload.cardStats, { cls: c.classFilter, type, core: false }),
			pred
		);
		return {
			groups: COSTS.map(({ key, label, has }) => ({
				key,
				label: label(),
				ranks: ranks.filter((r) => has(r.card))
			})),
			count: count(c),
			decksRunning: decksRunning(c, upgradesWhere(pred))
		};
	});

const eligibility = (ids: EligibilityCardId[], usedOnly = false) =>
	widget(CardEligibilityView, (c) => ({
		ids,
		usedOnly,
		cardStats: c.payload.cardStats,
		eligibilityInsights: c.payload.eligibilityInsights,
		source: deckSource(c),
		decksRunning: decksRunning(c)
	}));

/** An eligibility widget of one class's page, skipped on the others. */
const classEligibility = (cls: string, ids: EligibilityCardId[]): WidgetRenderer => ({
	...eligibility(ids),
	skip: (c) => c.classFilter !== cls
});

/** A few cards as scans, each with the decks that ran it. */
const cardScans = (spotlights: () => SpotlightCard[], cols = 5) =>
	widget(CardSpotlightView, (c) => ({
		spotlights: trackedSpotlights(spotlights(), c.payload.cardStats, pageProducts(c)),
		cols: Math.min(cols, spotlights().length),
		cardStats: c.payload.cardStats,
		decksRunning: decksRunning(c)
	}));

/** What an illustrator painted: investigators and player cards, lit by use. */
const illustratorUsage = (illustrator: Illustrator) =>
	widget(CardUtilizationView, (c) => {
		const { cards, investigators } = illustratorItems(illustrator, c.payload, pageProducts(c));
		const cardDecks = decksRunning(c);
		const investigatorDecks = decksPlaying(c);
		return {
			items: cards,
			played: cards.filter((i) => i.iconCount).length,
			apart: {
				items: investigators,
				label: m.cards_illustrator_investigators(),
				restLabel: m.cards_illustrator_cards()
			},
			decksRunning: (code: CardCode): CountedDecks =>
				cardByCode(code)?.cardType === CardType.Investigator
					? investigatorDecks(code)
					: cardDecks(code)
		};
	});

const coreSetHistory = (product: Product) =>
	widget(CardUtilizationView, (c) => ({
		...productItems(product, c.payload.cardStats),
		decksRunning: decksRunning(c)
	}));

const spotlightWidgets = Object.fromEntries(
	Object.entries(SPOTLIGHT_WIDGETS).map(([id, w]) => [
		id,
		widget(CardSpotlightView, (c) => {
			const spotlights = w.tracked
				? trackedSpotlights(w.spotlights(), c.payload.cardStats, pageProducts(c))
				: w.spotlights();
			return {
				spotlights,
				cols: w.cols,
				cardStats: c.payload.cardStats,
				rows: insightRows(w.rows(spotlights), c.payload.insightDecks, lists(c), deckSource(c)),
				decksRunning: decksRunning(c)
			};
		})
	])
);

/** The decks a widget covers on its page: one investigator's, one class's, one stat's, or all of them. */
const scopeOf = (c: RenderContext): DeckScope => ({
	cls: c.classFilter,
	stat: c.stat,
	investigator: c.investigator
});

/** The investigators of a class or by-stat page; null for them all. */
const investigatorFilter = (c: RenderContext): InvestigatorFilter | null =>
	c.classFilter ? ofClass(c.classFilter) : c.stat ? ofStat(c.stat) : null;

/** The decks the Trauma and Death and Insanity widgets count: the page's class's or stat's, or its investigator's,
 *  with where their counts find them. */
/** The page campaign's Refractions; a profile compiled before them has none. */
const refractionsOf = (c: RenderContext) =>
	c.family ? (c.payload.refractionUsage?.[c.family] ?? []) : [];

/** The page investigator's Epic Campaign Mode runs; a profile compiled before them has none. */
const epicRunsOf = (c: RenderContext) => {
	const investigator = c.investigator ? canonInvestigator(c.investigator) : null;
	return (c.payload.epicCampaignRuns ?? []).filter((r) => r.investigator === investigator);
};

const traumaDecks = (c: RenderContext) => {
	const filter = investigatorFilter(c);
	const source = deckSource(c);
	return {
		decks: filter
			? source.decks.filter((d) => {
					const card = cardByCode(d.investigator);
					return !!card && filter(card);
				})
			: source.decks,
		source,
		name: c.investigator ? investigatorName(c.investigator) : null
	};
};

/** The campaign decks for the deaths and insanities tally: those of the page's campaign on its page,
 *  a Return-to box's with its original's when they are combined. */
const campaignTraumaDecks = (c: RenderContext) => {
	const source = deckSource(c);
	const merge = c.payload.settings.combineReturnTo;
	const familyOfDeck = (code: string): string => {
		const log = getCampaignLog(code);
		return log ? (merge ? baseFamilyOf(log) : familyOf(log)) : code;
	};
	return {
		decks: source.decks.filter(
			(d) =>
				d.source === 'campaign' &&
				!!d.campaign &&
				(!c.family || familyOfDeck(d.campaign.campaignCode) === c.family)
		),
		source
	};
};

/** The investigator roster of the widget's page: owned or played, of the page's class or stat. */
const rosterOf = (c: RenderContext) =>
	trackedInvestigatorRoster(pageProducts(c), investigatorFilter(c), c.payload.investigatorCareers);

/** The basic weaknesses there are to draw: owned or drawn. */
const weaknessPool = (c: RenderContext) =>
	basicWeaknessPool(
		pageProducts(c),
		c.payload.weaknessDraws.map((w) => w.code)
	);

/** The cards the decks ran, narrowed to the page's card class and the widget's card type, and to
 *  the cards with a core set printing or those without when `core` is given. */
const ranksOf = (c: RenderContext, type: PlayerCardType | null = null, core?: boolean) =>
	rankedCards(c.payload.cardStats, { cls: c.classFilter, type, core });

/** The decks that ran each card; an investigator's page counts theirs. */
export const cardStatsOf = (c: RenderContext): ProfilePayload['cardStats'] =>
	c.investigator
		? countStats(careerOf(c.payload, c.investigator)?.cards ?? [])
		: c.payload.cardStats;

/** The decks behind a card's count, for the count to open: those `upgradesOf` takes. */
export const decksRunning =
	(c: RenderContext, upgradesOf: UpgradesOf = () => 'any') =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const upgrades = upgradesOfCode(upgradesOf, code);
		const total = decksWith(cardStatsOf(c)[code], upgrades);
		return countedDecks(deckSource(c), total, (d) => ranWith(d, code, upgrades));
	};

/** The decks of Standalone Archives behind a card's count, for the count to open. */
const standaloneModeDecksRunning =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const upgrades = upgradesOfCode(() => 'any', code);
		const source = deckSource(c);
		return countedDecks(
			{ ...source, decks: source.decks.filter((d) => d.source === 'standalone') },
			decksWith(c.payload.standaloneModeCardStats[code], upgrades),
			(d) => ranWith(d, code, upgrades)
		);
	};

/** The decks behind an investigator's count, whatever the printing, for the count to open. */
const decksPlaying =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonInvestigator(printing);
		const total = careerOf(c.payload, code)?.decks;
		return countedDecks(deckSource(c), total ?? 0, (d) => d.investigator === code);
	};

/** The decks behind a basic weakness's count, for the count to open. */
const decksDrawing =
	(c: RenderContext) =>
	(code: CardCode): CountedDecks => {
		const total = c.payload.weaknessDraws.find((x) => x.code === code)?.decks;
		return countedDecks(deckSource(c), total ?? 0, (d) => !!d.weaknesses?.includes(code));
	};

const isNonCoreLevelZero = (card: Card): boolean => !card.xp && !hasCorePrinting(card.code);
const isUpgraded = (card: Card): boolean => !!card.xp;

/** The cards meeting `pred` an investigator's decks with a back ran most, by card type. */
const mostUsedOnBack = (back: CardBack, pred: (card: Card) => boolean): WidgetRenderer =>
	widget(CardStaplesView, (c) => ({
		byType: ranksByType(
			ranOnBack(c, back).filter(({ code }) => {
				const card = cardByCode(code);
				return !!card && pred(card);
			})
		),
		count: count(c),
		decksRunning: decksOnBack(c, back),
		linked: false
	}));

export const mostUsedLevelZero = (back: CardBack) => mostUsedOnBack(back, isNonCoreLevelZero);
export const mostUsedUpgraded = (back: CardBack) => mostUsedOnBack(back, isUpgraded);

/** The cards a back lets in as tiles, filled by the decks with it. */
export const cardsOfBack = (c: RenderContext, back: CardBack, usable: ReadonlySet<CardCode>) => ({
	cardStats: countStats(ranOnBack(c, back)),
	usable,
	decksRunning: decksOnBack(c, back)
});

/** The owned Specialist cards a front of the page's investigator can take, lit by every deck. Where
 *  the parallel front's traits take others, its own widget is lit by the decks with that front only;
 *  the regular front's still counts every deck, as a parallel deck can run one of its Specialists too
 *  (Rex Murphy's On Their Heels). */
const specialistSet = (c: RenderContext, front: CardFront) => {
	const investigator = c.investigator ?? '';
	const codes = specialistsOnFront(investigator, front);
	const apart = front === 'parallel' && parallelChangesSpecialists(investigator);
	return {
		...utilizationItems(
			(card) => codes.has(card.code),
			apart ? countStats(ranOnFront(c, front)) : cardStatsOf(c),
			pageProducts(c),
			null
		),
		decksRunning: apart ? decksOnFront(c, front) : decksRunning(c)
	};
};

/** Left out without an owned Specialist card to take, so without The Drowned City. */
export const specialistUsage = (front: CardFront): WidgetRenderer => ({
	...widget(CardSetView, (c) => specialistSet(c, front)),
	skip: (c) => (front === 'parallel' && !ownedParallel(c)) || !specialistSet(c, front).items.length
});

export const SHARED_RENDERERS: Record<string, WidgetRenderer> = {
	overview: widget(SingleCampaignSummary, (c) => ({
		record: c.pick(c.payload.winLossRecord),
		clear: c.pick(c.payload.clearGrid),
		endings: c.pick(c.payload.endings),
		trackedDifficulties: c.payload.settings.trackedDifficulties,
		logOnly: c.ctx.logOnly
	})),
	resolutionCoverage: {
		...widget(ResolutionCoverage, (c) => ({ scenarios: c.ctx.scenarios })),
		skip: (c) => !c.payload.settings.showScenarioResolutions
	},
	// The widgets listing campaigns one by one are left out when Archived Campaign Visibility hides
	// every campaign they would list.
	campaignsPlayed: {
		...widget(CampaignsPlayedView, (c) => ({ campaigns: c.payload.campaigns })),
		skip: (c) => !c.payload.campaigns.length
	},
	campaignOverview: widget(
		CampaignOverview,
		(c) => ({
			grid: c.slice(c.payload.clearGrid),
			winLoss: c.slice(c.payload.winLossRecord),
			endings: c.slice(c.payload.endings),
			campaigns: c.payload.campaigns,
			trackedDifficulties: c.payload.settings.trackedDifficulties,
			pageFamilies: campaignPages(c),
			logOnly: c.ctx.logOnly
		}),
		(c) => {
			if (!campaignOutcomesShown(c)) return m.widget_campaign_overview();
			const shown = c.slice(c.payload.clearGrid);
			const won = new Set(
				c
					.slice(c.payload.winLossRecord)
					.filter((r) => r.wins > 0)
					.map((r) => r.family)
			);
			return m.framework_title_campaign_overview({
				cleared: shown.filter((r) => won.has(r.family)).length,
				total: shown.length
			});
		}
	),
	clearGrid: clearGrid(),
	clearGridChapterOne: clearGrid(1),
	clearGridChapterTwo: clearGrid(2),
	standalonesOverview,
	standalonesOutcomesChapterOne: standalonesOutcomes('packOne'),
	standalonesOutcomesChapterTwo: standalonesOutcomes('packTwo'),
	standalonesOutcomesChallengesChapterOne: standalonesOutcomes('challengeOne'),
	standalonesOutcomesChallengesChapterTwo: standalonesOutcomes('challengeTwo'),
	standaloneCalendar: widget(StandaloneCalendar, (c) => ({
		stats: c.modeOnly ? c.payload.standaloneModeOnly : c.payload.standalones
	})),
	calendar: {
		...widget(CalendarTimeline, (c) => ({
			calendar: c.slice(c.payload.calendar),
			logSheets: c.payload.settings.showLogSheets ? c.payload.logSheets : {}
		})),
		skip: (c) => !c.slice(c.payload.calendar).length
	},
	traumaTally: {
		...widget(TraumaTallyView, campaignTraumaDecks),
		// Without trauma, death and insanity the decks carry no ends.
		skip: (c) => !c.payload.settings.showTrauma
	},
	winLossRecord: {
		...widget(
			WinLossRecordView,
			(c) => ({ records: c.slice(c.payload.winLossRecord), showFamilyName: !c.family }),
			(c) =>
				m.framework_title_win_loss({
					wins: c.payload.summary.campaignWins,
					plays: c.payload.summary.campaignPlays
				})
		),
		skip: (c) => !campaignOutcomesShown(c)
	},
	achievements: {
		...widget(
			ProfileAchievements,
			(c) => ({ families: c.slice(c.payload.achievements.families), showFamilyName: !c.family }),
			(c) => {
				const families = c.slice(c.payload.achievements.families);
				return m.framework_title_achievements({
					earned: families.reduce((n, f) => n + f.earned, 0),
					total: families.reduce((n, f) => n + f.total, 0)
				});
			}
		),
		skip: (c) => !c.payload.settings.showAchievements
	},
	allAchievements: {
		...widget(
			AllAchievements,
			(c) => ({ families: c.payload.achievements.families }),
			(c) =>
				m.framework_title_all_achievements({
					earned: c.payload.summary.achievementsEarned,
					total: c.payload.summary.achievementsTotal
				})
		),
		skip: (c) => !c.payload.settings.showAchievements
	},
	scenarioXp: widget(ScenarioXpView, (c) => ({
		scenarios: c.slice(c.payload.scenarios),
		showFamilyName: !c.family
	})),
	specialInteractions: widget(SpecialInteractions, (c) => ({
		special: c.pick(c.payload.specialInteractions),
		source: deckSource(c)
	})),
	standaloneUsage: widget(StandaloneUsageView, (c) => {
		const rows = c.family
			? (c.pick(c.payload.standaloneUsage)?.standalones ?? [])
			: mergeStandaloneUsage(c.payload.standaloneUsage);
		// Log-only mode counts a side story as played but reads no resolution for it.
		return {
			rows: c.ctx.logOnly ? rows.map((r) => ({ ...r, resolutions: [] })) : rows,
			family: c.family
		};
	}),
	rewardsUnlocked: widget(RewardCards, (c) => ({
		rewards: rewardsOf(c).filter(
			(r) => r.earned.total > 0 || isCardTracked(cardByCode(r.code)?.product, pageProducts(c))
		)
	})),
	standaloneSources: widget(StandaloneSources, (c) => ({ stat: c.ctx.standalone })),
	standaloneEndings: widget(StandaloneEndings, (c) => ({
		rules: pageRules(c),
		tallies: (c.blob as StandalonePageBlob | null)?.endings ?? null,
		challenge: pageChallenge(c),
		challengeBlob: pageChallenge(c) ? (c.blob as ChallengeBlob | null) : null
	})),
	standaloneCards: widget(StandaloneCards, (c) => ({
		cards: pageCards(pageKey(c) ?? '', (c.blob as StandalonePageBlob | null)?.cards)
	})),
	standalonesCards: widget(StandalonesCards, (c) => ({
		groups: standaloneCardGroups(
			standaloneTiles(
				c.payload.standalones,
				trackedProductList(c.payload.settings.untrackedProducts),
				c.payload.settings.trackChallenges
			),
			c.payload.standaloneBespoke,
			rewardsOf(c)
		)
	})),
	challengeScore: widget(
		ChallengeScore,
		(c) => ({
			challenge: pageChallenge(c),
			scores: (c.blob as ChallengeBlob | null)?.scores ?? null,
			best: (c.blob as ChallengeBlob | null)?.bestScore ?? null
		}),
		(c) => {
			const prefix = pageChallenge(c)?.prefix;
			return prefix ? standaloneText(`standalone_${prefix}_score_title`) : c.def.label();
		}
	),
	standaloneOverview: widget(StandaloneOverview, (c) => {
		const stat = c.ctx.standalone;
		return {
			stat,
			trackedDifficulties: c.payload.settings.trackedDifficulties,
			difficulties: stat
				? standaloneDifficulties(stat.catalogueCode, stat.scenario, !c.modeOnly, stat.plays)
				: []
		};
	}),
	standaloneReward: widget(StandaloneReward, (c) => ({ reward: pageReward(c) })),
	campaignReward: {
		...widget(RewardCards, (c) => ({ rewards: campaignRewards(c) })),
		skip: (c) => !campaignRewards(c).length
	},
	standalonePlays: widget(StandalonePlays, (c) => ({ stat: c.ctx.standalone })),
	standaloneDeckXp: widget(StandaloneDeckXp, (c) => ({
		stat: c.ctx.standalone,
		history: c.payload.deckHistory,
		campaigns: campaignsShown(c)
	})),

	cardInsights: widget(CardInsightsView, (c) => ({
		insights: cardInsights(c.payload.cardStats, pageProducts(c), c.classFilter),
		classFilter: c.classFilter
	})),
	cardHistory: coreSetHistory(Product.RevisedCoreSet),
	cardHistory2026: coreSetHistory(Product.CoreSet2026),
	cardHistoryOnce: widget(CoreSetUsedOnceView, (c) => ({
		product: Product.RevisedCoreSet,
		usedOnce: c.payload.usedOnce,
		title: c.def.label()
	})),
	cardHistoryOnce2026: widget(CoreSetUsedOnceView, (c) => ({
		product: Product.CoreSet2026,
		usedOnce: c.payload.usedOnce,
		title: c.def.label()
	})),
	permanentCards: cardUtilization(isPermanent),
	exceptionalCards: cardUtilization(isExceptional),
	level1Cards: cardUtilization(isLevel(1)),
	level2Cards: cardUtilization(isLevel(2)),
	level3Cards: cardUtilization(isLevel(3)),
	level4Cards: cardUtilization(isLevel(4)),
	level5Cards: cardUtilization(isLevel(5)),
	classLevel0Cards: cardUtilization(levelBetween(0, 0)),
	classLevel1To2Cards: cardUtilization(levelBetween(1, 2)),
	classLevel3To5Cards: cardUtilization(levelBetween(3, 5)),
	multiClassCards: cardUtilization(isMultiClass),
	circleUndoneMultiClass: seriesUtilization(isCircleUndoneMultiClass),
	multiClassAccess: widget(MultiClassAccessView, (c) => ({
		cards: trackedCanonCards(pageProducts(c), null).filter(isMultiClass),
		access: c.payload.multiClassAccess,
		source: deckSource(c)
	})),
	researchedCards: cardUtilization(hasTag('keyword-researched')),
	exileCards: cardUtilization(isExile),
	myriadCards: cardUtilization(isMyriad),
	bondedSearchingCards: cardUtilization(searchesBonded),
	skillCards: cardUtilization(isSkillCard),
	customizableCards: widget(CustomizableCardsView, (c) => ({
		customizableUsage: c.payload.customizableUsage,
		source: deckSource(c)
	})),
	...spotlightWidgets,
	covenantCards: cardScans(covenantCards),
	tarotCards: cardUtilization(isTarot),
	multiClassTalents: cardScans(multiClassTalents),
	maskCards: cardScans(maskCards, 6),
	synergyCards: cardScans(synergyCards, 6),
	xpCards: cardScanUtilization(hasTag('c-deck-progression')),
	revisedCoreUpgrades: cardScanUtilization(upgradesRevisedCoreCard),
	healingCards: cardUtilization(healsAny, () => ({
		label: m.cards_function_heals(),
		choices: [
			{ value: 'both', label: m.cards_function_both(), has: healsAny },
			{ value: 'damage', label: m.cards_function_heals_damage(), has: healsDamage },
			{ value: 'horror', label: m.cards_function_heals_horror(), has: healsHorror }
		]
	})),
	blessCurseCards: cardUtilization(anyOf(worksWithBless, worksWithCurse), () => ({
		label: m.cards_function_tokens(),
		choices: [
			{ value: 'both', label: m.cards_function_both(), has: anyOf(worksWithBless, worksWithCurse) },
			{ value: 'bless', label: m.cards_function_tokens_bless(), has: worksWithBless },
			{ value: 'curse', label: m.cards_function_tokens_curse(), has: worksWithCurse }
		]
	})),
	blessedCursedCards: cardUtilization(hasTrait('blessed', 'cursed')),
	asIfCards: cardUtilization(hasTag('as-if')),
	enemyLocationControlCards: cardUtilization(hasTag('c-enemy-location-control')),
	enemyAttachmentCards: cardUtilization(hasTag('attach-enemy')),
	locationAttachmentCards: cardUtilization(hasTag('attach-location')),
	eliminateSelfCards: cardUtilization(hasTag('eliminate-self')),
	assetAttachmentCards: cardUtilization(hasTag('attach-asset')),
	lastingEffectCards: cardUtilization(hasTag('c-lasting-effect')),
	delayedEffectCards: cardUtilization(hasTag('delayed-effect')),
	spellTraitCards: cardScanUtilization(hasTrait('spell')),
	illicitTraitCards: cardScanUtilization(hasTrait('illicit')),
	ritualTraitCards: cardScanUtilization(hasTrait('ritual')),
	scienceTraitCards: cardScanUtilization(hasTrait('science')),
	dreamlandsTraitCards: cardScanUtilization(hasTrait('dreamlands')),
	auguryTraitCards: cardScanUtilization(hasTrait('augury')),
	blessedTraitCards: cardScanUtilization(hasTrait('blessed')),
	boldTraitCards: cardScanUtilization(hasTrait('bold')),
	cursedTraitCards: cardScanUtilization(hasTrait('cursed')),
	fatedTraitCards: cardScanUtilization(hasTrait('fated')),
	pactTraitCards: cardScanUtilization(hasTrait('pact')),
	policeTraitCards: cardScanUtilization(hasTrait('police')),
	researchTraitCards: cardScanUtilization(hasTrait('research')),
	supplyTraitCards: cardScanUtilization(hasTrait('supply')),
	armorAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'armor')),
	charmAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'charm')),
	clothingAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'clothing')),
	conditionAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'condition')),
	connectionAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'connection')),
	criminalAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'criminal')),
	dreamlandsAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'dreamlands')),
	illicitAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'illicit')),
	itemAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'item')),
	miskatonicAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'miskatonic')),
	occultAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'occult')),
	rangedAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'ranged')),
	ritualAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'ritual')),
	scienceAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'science')),
	talentAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'talent')),
	spellEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'spell')),
	spellActionEvents: cardUtilization(
		spellEventWithAction(BasicAction.Fight, BasicAction.Investigate, BasicAction.Evade),
		() => ({
			label: m.cards_asset_actions(),
			flexible: true,
			choices: [
				{ value: 'all', label: m.cards_asset_actions_all(), has: () => true },
				{
					value: 'fight',
					label: m.cards_asset_actions_fight(),
					has: spellEventAction(BasicAction.Fight)
				},
				{
					value: 'investigate',
					label: m.cards_asset_actions_investigate(),
					has: spellEventAction(BasicAction.Investigate)
				},
				{
					value: 'evade',
					label: m.cards_asset_actions_evade(),
					has: spellEventAction(BasicAction.Evade)
				}
			]
		})
	),
	fortuneEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'fortune')),
	gambitEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'gambit')),
	illicitEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'illicit')),
	ritualEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'ritual')),
	scienceEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'science')),
	dreamlandsEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'dreamlands')),
	favorEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'favor')),
	serviceEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'service')),
	spellSkills: cardScanUtilization(typeWithTrait(CardType.Skill, 'spell')),
	itemEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'item')),
	spiritAssetSkillCards: cardScanUtilization(
		allOf(anyOf(ofCardType(CardType.Asset), ofCardType(CardType.Skill)), hasTrait('spirit'))
	),
	trickAssetSkillCards: cardScanUtilization(
		allOf(anyOf(ofCardType(CardType.Asset), ofCardType(CardType.Skill)), hasTrait('trick'))
	),
	favorAssetSkillCards: cardScanUtilization(
		allOf(anyOf(ofCardType(CardType.Asset), ofCardType(CardType.Skill)), hasTrait('favor'))
	),
	doomPlayCards: cardUtilization(hasTag('c-doom-play')),
	passiveBoostAssets: cardUtilization(allOf(ofCardType(CardType.Asset), givesPassiveBoost)),
	chargeAssets: cardUtilization(hasTag('uses-x-charge')),
	secretAssets: cardUtilization(hasTag('uses-x-secret')),
	ammoAssets: cardUtilization(hasTag('uses-x-ammo')),
	supplyAssets: cardUtilization(hasTag('uses-x-supply')),
	tankCards: cardUtilization(hasTag('c-tank')),
	mobilityCards: cardUtilization(hasTag('c-mobility')),
	chargeSupportCards: cardScanUtilization(hasTag('uses-support-charge')),
	secretSupportCards: cardScanUtilization(hasTag('uses-support-secret')),
	ammoSupportCards: cardScanUtilization(hasTag('uses-support-ammo')),
	supplySupportCards: cardScanUtilization(hasTag('uses-support-supply')),
	assetSupportCards: cardScanUtilization(supportsAssets),
	eventSupportCards: cardScanUtilization(supportsEvents),
	skillSupportCards: cardScanUtilization(supportsSkills),
	thornsCards: cardUtilization(hasTag('c-thorns')),
	hurtPayoffCards: cardUtilization(isHurtPayoff),
	bigHandCards: cardUtilization(hasTag('c-big-hand')),
	handDiscardCards: cardUtilization(discardsFromHand),
	economyCards: cardUtilization(hasTag('c-economy')),
	resourceGainCards: cardUtilization(gainsResources),
	discountCards: cardUtilization(givesDiscount),
	improvisedCards: cardScanUtilization(hasTrait('improvised')),
	gambitCards: cardUtilization(hasTrait('gambit')),
	fortuneCards: cardUtilization(hasTrait('fortune')),
	agendaDoomCards: cardScanUtilization(hasTag('c-agenda-doom')),
	phaseCards: cardScanUtilization(hasTag('phase-skip', 'phase-repeat')),
	extraActionCards: cardUtilization(hasTag('c-extra-actions')),
	forbiddenCards: {
		// Lit by every deck that ran a forbidden card, also before it was forbidden; with each deck's own
		// taboo setting respected, only by the decks that held it forbidden.
		...cardScanUtilization((form) => isForbidden(form) && (!decksRespected() || isTabooForm(form))),
		// No card is forbidden without the taboo list.
		skip: (c) => c.payload.settings.tabooVersions === 'regular'
	},
	tabooCheaperCards: {
		...cardScanUtilization(isTabooCheaper),
		// Only the taboo version is cheaper, so it shows only while that version counts.
		skip: (c) => c.payload.settings.tabooVersions === 'regular'
	},
	deadlyWeaknesses: widget(DeadlyWeaknessesView, (c) => {
		const source = deckSource(c);
		return {
			// The Campaign Archive's: campaigns and standalones, never a detached deck.
			decks: source.decks.filter((d) => d.source !== 'detached'),
			source,
			showTrauma: c.payload.settings.showTrauma
		};
	}),
	tabooCostlierCards: {
		...cardScanUtilization(isTabooCostlier),
		skip: (c) => c.payload.settings.tabooVersions === 'regular'
	},
	actionCountPayoffCards: cardScanUtilization(isActionCountPayoff),
	drawTriggerCards: cardScanUtilization(hasTag('timing-after-draw-self')),
	treacheryHandlingCards: cardUtilization(hasTag('c-treachery-handling')),
	parleyCards: cardUtilization(hasTag('c-parley')),
	sealCards: cardUtilization(hasTag('c-seal')),
	deckSearchCards: cardUtilization(hasTag('c-deck-search', 'deck-search-encounter'), () => ({
		label: m.cards_function_deck(),
		choices: [
			{
				value: 'both',
				label: m.cards_function_both(),
				has: hasTag('c-deck-search', 'deck-search-encounter')
			},
			{
				value: 'investigator',
				label: m.cards_function_deck_investigator(),
				has: hasTag('c-deck-search')
			},
			{
				value: 'encounter',
				label: m.cards_function_deck_encounter(),
				has: hasTag('deck-search-encounter')
			}
		]
	})),
	encounterDeckLookCards: cardUtilization(hasTag('deck-look-encounter')),
	deckDrawCards: cardUtilization(hasTag('c-draw')),
	// A chaos token is a game effect too.
	effectCancelCards: cardUtilization(
		hasTag('c-cancel-effect', 'cancel-chaos', 'c-ignore-effect', 'c-ignore-token'),
		() => ({
			label: m.cards_function_kind(),
			choices: [
				{
					value: 'both',
					label: m.cards_function_both(),
					has: hasTag('c-cancel-effect', 'cancel-chaos', 'c-ignore-effect', 'c-ignore-token')
				},
				{
					value: 'cancel',
					label: m.cards_function_cancels(),
					has: hasTag('c-cancel-effect', 'cancel-chaos')
				},
				{
					value: 'ignore',
					label: m.cards_function_ignores(),
					has: hasTag('c-ignore-effect', 'c-ignore-token')
				}
			]
		})
	),
	tokenCancelCards: cardUtilization(hasTag('cancel-chaos', 'c-ignore-token'), () => ({
		label: m.cards_function_kind(),
		choices: [
			{
				value: 'both',
				label: m.cards_function_both(),
				has: hasTag('cancel-chaos', 'c-ignore-token')
			},
			{ value: 'cancel', label: m.cards_function_cancels(), has: hasTag('cancel-chaos') },
			{ value: 'ignore', label: m.cards_function_ignores(), has: hasTag('c-ignore-token') }
		]
	})),
	tokenRevealCards: cardUtilization(hasTag('c-token-reveal'), () => ({
		label: m.cards_function_kind(),
		choices: [
			{
				value: 'both',
				label: m.cards_function_both(),
				has: hasTag('c-token-reveal')
			},
			{
				value: 'manual',
				label: m.cards_function_reveals_manual(),
				has: hasTag('chaos-reveal-manual')
			},
			{
				value: 'extra',
				label: m.cards_function_reveals_extra(),
				has: hasTag('chaos-reveal-more')
			}
		]
	})),
	difficultyReductionCards: cardUtilization(hasTag('c-difficulty-reduction'), () => ({
		label: m.cards_function_reduces(),
		choices: [
			{
				value: 'both',
				label: m.cards_function_both(),
				has: hasTag('c-difficulty-reduction')
			},
			{
				value: 'shroud',
				label: m.cards_function_reduces_shroud(),
				has: hasTag('location-shroud-reduction')
			},
			{
				value: 'difficulty',
				label: m.cards_function_reduces_difficulty(),
				has: hasTag(
					'test-difficulty-reduce',
					'enemy-value-fight-reduction',
					'enemy-value-evade-reduction'
				)
			}
		]
	})),
	succeedByCards: cardUtilization(hasTag('c-succeed-by')),
	precisionCards: cardUtilization(hasTag('c-precision')),
	evadePayoffCards: cardUtilization(isEvadePayoff),
	damageCards: cardUtilization(hasTag('c-automatic-damage')),
	failBenefitCards: cardUtilization(hasTag('c-fail-benefit')),
	evidenceCards: cardScanUtilization(hasTag('c-evidence')),
	firearmSupportCards: cardUtilization(hasTag('trait-support-firearm')),
	...Object.fromEntries(ILLUSTRATORS.map((i) => [i.id, illustratorUsage(i)])),
	specialistCards: {
		...widget(SpecialistCardsView, (c) => ({
			specialistUsage: c.payload.specialistUsage,
			roster: rosterOf(c).map((r) => r.card),
			trackedProducts: pageProducts(c),
			source: deckSource(c)
		})),
		// Every Specialist card is neutral: of the class pages, only Neutral's has it.
		skip: (c) => c.classFilter !== null && c.classFilter !== 'neutral'
	},
	charismaRelic: widget(CharismaRelicView, (c) => ({
		cardStats: c.payload.cardStats,
		insightDecks: c.payload.insightDecks,
		lists: lists(c),
		source: deckSource(c),
		decksRunning: decksRunning(c),
		charismaTopDecks: c.payload.charismaTopDecks,
		relicTopDecks: c.payload.relicTopDecks
	})),
	coreAlliesL0: cardUtilization(isCoreAllyL0),
	viciousBlowDeduction: eligibility(['viciousBlow', 'deduction']),
	coreTalents: eligibility(
		['physicalTraining', 'hyperawareness', 'hardKnocks', 'arcaneStudies', 'digDeep'],
		true
	),
	coreTalents2026: eligibility(
		['endurance', 'sharpRhetoric', 'silverTongue', 'spiritualIntuition', 'levelheaded'],
		true
	),
	// The class pages' card insights: each shows on its class's page only.
	magnifyingGlass: classEligibility('seeker', ['magnifyingGlass']),
	milanDorothy: classEligibility('seeker', ['milanDorothy']),
	rogueStaples: classEligibility('rogue', ['luckyCigaretteCase', 'pickpocketingStickyFingers']),
	shrivellingCosmicFlame: classEligibility('mystic', ['shrivelling', 'cosmicFlame']),
	wardArcaneInitiate: classEligibility('mystic', ['wardOfProtection', 'arcaneInitiate']),
	survivorStaples: classEligibility('survivor', ['luckyTimelyIntervention', 'lookWhatIFound']),

	// The most-used lists leave out the core set cards, since nearly every deck runs some of them.
	cardStaples: widget(CardStaplesView, (c) => ({
		byType: {
			asset: ranksOf(c, 'asset', false),
			event: ranksOf(c, 'event', false),
			skill: ranksOf(c, 'skill', false)
		},
		count: count(c),
		decksRunning: decksRunning(c)
	})),
	assetsByClass: ranksByClass('asset', isNotAlly),
	alliesByClass: ranksByClass('asset', isAlly),
	assetsByCost: ranksByCost('asset', isNotAlly),
	cardsByCost: ranksByCost(null),
	weaponAssets: cardUtilization(typeWithTrait(CardType.Asset, 'weapon')),
	firearmAssets: cardUtilization(typeWithTrait(CardType.Asset, 'firearm')),
	meleeAssets: cardUtilization(typeWithTrait(CardType.Asset, 'melee')),
	toolAssets: cardUtilization(typeWithTrait(CardType.Asset, 'tool')),
	spellAssets: cardUtilization(typeWithTrait(CardType.Asset, 'spell')),
	spellActionAssets: cardUtilization(
		spellAssetWithAction(BasicAction.Fight, BasicAction.Investigate, BasicAction.Evade),
		() => ({
			label: m.cards_asset_actions(),
			flexible: true,
			choices: [
				{ value: 'all', label: m.cards_asset_actions_all(), has: () => true },
				{
					value: 'fight',
					label: m.cards_asset_actions_fight(),
					has: spellAssetAction(BasicAction.Fight)
				},
				{
					value: 'investigate',
					label: m.cards_asset_actions_investigate(),
					has: spellAssetAction(BasicAction.Investigate)
				},
				{
					value: 'evade',
					label: m.cards_asset_actions_evade(),
					has: spellAssetAction(BasicAction.Evade)
				}
			]
		})
	),
	tomeAssets: cardUtilization(typeWithTrait(CardType.Asset, 'tome')),
	relicAssets: cardUtilization(typeWithTrait(CardType.Asset, 'relic')),
	creatureAssets: cardUtilization(typeWithTrait(CardType.Asset, 'creature')),
	handAssets: cardUtilization(hasSlot(Slot.Hand)),
	twoHandedAssets: cardUtilization(hasSlot(Slot.HandX2)),
	arcaneAssets: cardUtilization(hasSlot(Slot.Arcane, Slot.ArcaneX2)),
	allyAssets: cardUtilization(isAlly),
	accessoryAssets: cardUtilization(hasSlot(Slot.Accessory)),
	footwearAssets: cardScans(footwearCards),
	resourceTalents: cardUtilization(isResourceTalent),
	composureAssets: cardScanUtilization(typeWithTrait(CardType.Asset, 'composure')),
	patronAllies: cardScanUtilization(allOf(isAlly, hasTrait('patron'))),
	wayfarerAllies: cardScanUtilization(allOf(isAlly, hasTrait('wayfarer'))),
	witchAllies: cardScanUtilization(allOf(isAlly, hasTrait('witch'))),
	summonAllies: cardScanUtilization(allOf(isAlly, hasTrait('summon'))),
	sorcererAllies: cardScanUtilization(allOf(isAlly, hasTrait('sorcerer'))),
	bodyAssets: cardUtilization(hasSlot(Slot.Body)),
	eventsByClass: ranksByClass('event'),
	fastEventsByClass: ranksByClass('event', isFastEvent),
	eventsByCost: ranksByCost('event'),
	tacticEvents: cardUtilization(typeWithTrait(CardType.Event, 'tactic')),
	insightEvents: cardUtilization(typeWithTrait(CardType.Event, 'insight')),
	trickEvents: cardUtilization(typeWithTrait(CardType.Event, 'trick')),
	spiritEvents: cardUtilization(typeWithTrait(CardType.Event, 'spirit')),
	dilemmaEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'dilemma')),
	boldFatedEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'bold', 'fated')),
	doubleEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'double')),
	paradoxEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'paradox')),
	trapEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'trap')),
	upgradeEvents: cardScanUtilization(typeWithTrait(CardType.Event, 'upgrade')),
	fastEvents: cardUtilization(isFastEvent),
	fightEvents: cardUtilization(eventWithAction(BasicAction.Fight)),
	evadeEvents: cardUtilization(eventWithAction(BasicAction.Evade)),
	investigateEvents: cardUtilization(eventWithAction(BasicAction.Investigate)),
	parleyEvents: cardUtilization(eventWithAction(BasicAction.Parley)),
	skillsByClass: ranksByClass('skill'),
	practicedSkills: cardUtilization(typeWithTrait(CardType.Skill, 'practiced')),
	innateSkills: cardUtilization(typeWithTrait(CardType.Skill, 'innate')),
	developedSkills: cardUtilization(typeWithTrait(CardType.Skill, 'developed')),
	fortuneSkills: cardUtilization(typeWithTrait(CardType.Skill, 'fortune')),
	gambitSkills: cardUtilization(typeWithTrait(CardType.Skill, 'gambit')),
	expertSkills: cardUtilization(typeWithTrait(CardType.Skill, 'expert')),
	cardSlots: widget(CardSlotsView, (c) => ({
		slots: topBySlot(ranksOf(c, 'asset', false), PER_SLOT),
		decksRunning: decksRunning(c)
	})),
	xpSpending: widget(XpSpendingView, (c) => ({ sums: c.payload.deckCareer, ranks: ranksOf(c) })),
	basicWeaknesses: widget(
		BasicWeaknessesView,
		(c) => ({
			chapters: weaknessChapters(weaknessPool(c), c.payload.weaknessDraws, pageProducts(c)),
			decksDrawing: decksDrawing(c)
		}),
		(c) =>
			m.framework_title_basic_weaknesses({
				drawn: c.payload.weaknessDraws.length,
				total: weaknessPool(c).length
			})
	),
	playerCardUsage: {
		...widget(PlayerCardUsageView, (c) => ({
			trackedProducts: pageProducts(c),
			cls: scopeOf(c).cls,
			...(c.investigator
				? cardsOfBack(c, 'regular', usableCards(c.investigator))
				: { cardStats: c.payload.cardStats, decksRunning: decksRunning(c) })
		})),
		// Every card the investigator, or the page's class, takes; every player card is no search.
		search: (c) => {
			const scope = c.investigator ? accessOf(c.investigator) : classScope(c);
			return scope ? { scope, query: '' } : null;
		}
	},

	investigatorCareer: widget(InvestigatorCareerView, (c) => ({
		sums: scopedSums(c.payload, scopeOf(c)),
		roster: rosterOf(c),
		byClass: !c.classFilter
	})),
	investigatorUsage: widget(InvestigatorUsageView, (c) => ({
		trackedProducts: pageProducts(c),
		filter: investigatorFilter(c),
		careers: c.payload.investigatorCareers
	})),
	standaloneModeInvestigatorUsage: {
		...widget(InvestigatorUsageView, (c) => ({
			trackedProducts: pageProducts(c),
			filter: null,
			careers: c.payload.standaloneModeInvestigatorCareers
		})),
		skip: (c) => !c.payload.settings.showInvestigators
	},
	standaloneModePlayerCardUsage: {
		...widget(PlayerCardUsageView, (c) => ({
			trackedProducts: pageProducts(c),
			cls: null,
			cardStats: c.payload.standaloneModeCardStats,
			decksRunning: standaloneModeDecksRunning(c)
		})),
		skip: (c) => !c.payload.settings.showPlayerCards
	},
	investigatorTrauma: {
		...widget(InvestigatorTraumaView, (c) => ({ decks: traumaDecks(c).decks })),
		// Compile Settings can keep them off the profile.
		skip: (c) => !c.payload.settings.showTrauma
	},
	ultimatumsBoons: {
		...widget(UltimatumsBoonsView, (c) => ({ usage: c.payload.ultimatumBoonUsage ?? [] })),
		// Only once a campaign had one, and the profile shows Ultimatums or Boons.
		skip: (c) => !c.payload.ultimatumBoonUsage?.length
	},
	campaignRefractions: {
		...widget(RefractionsView, (c) => ({
			uses: refractionsOf(c),
			family: c.family ?? '',
			endings: c.pick(c.payload.endings),
			logOnly: c.ctx.logOnly
		})),
		// Only for a campaign with Refractions, while the profile shows them.
		skip: (c) => !refractionsOf(c).length
	},
	investigatorEpicCampaignMode: {
		...widget(InvestigatorEpicCampaignView, (c) => ({
			runs: epicRunsOf(c),
			campaigns: c.payload.campaigns,
			group: c.payload.subject.kind === 'group'
		})),
		// Only for an investigator who was carried through campaigns, with Epic Campaign Mode on.
		skip: (c) => !c.payload.settings.epicCampaignMode || !epicRunsOf(c).length
	},
	investigatorDeathInsanity: {
		...widget(InvestigatorDeathInsanityView, (c) => ({
			...traumaDecks(c),
			portrait: c.investigator ?? null
		})),
		skip: (c) => !c.payload.settings.showTrauma
	},
	investigatorVersions: {
		...widget(
			InvestigatorVersionsView,
			(c) => ({
				career: careerOf(c.payload, c.investigator),
				parallel: ownedParallel(c),
				sets: c.investigator ? choiceSets(c.investigator, !!ownedParallel(c)) : [],
				name: c.investigator ? investigatorName(c.investigator) : '',
				source: deckSource(c)
			}),
			(c) =>
				c.investigator && !ownedParallel(c)
					? m.framework_title_investigator_choices()
					: c.def.label()
		),
		// Only for an investigator with an owned parallel or a deckbuilding choice. Wendy Adams and Lola
		// Hayes have theirs on the parallel.
		skip: (c) => !!c.investigator && !ownedParallel(c) && !choiceSets(c.investigator, false).length
	},
	investigatorHeader: widget(
		InvestigatorHeaderView,
		(c) => ({
			card: cardByCode(c.investigator ?? '') ?? null,
			career: careerOf(c.payload, c.investigator) ?? null,
			source: deckSource(c)
		}),
		(c) => (c.investigator ? investigatorName(c.investigator) : c.def.label())
	),
	investigatorDecks: widget(InvestigatorDecksView, (c) => ({
		listing: deckListing(decksOf(c.payload, c.investigator)),
		campaigns: campaignsShown(c)
	})),
	investigatorFavoriteCards: mostUsedLevelZero('regular'),
	investigatorUpgradedCards: mostUsedUpgraded('regular'),
	investigatorSpecialists: specialistUsage('regular')
};

/** The page's standalone key, from its scenario's plays. */
function pageKey(c: RenderContext): string | null {
	const stat = c.ctx.standalone;
	return stat ? standaloneKey(stat.catalogueCode, stat.scenario) : null;
}

function pageRules(c: RenderContext): StandaloneRules | null {
	const key = pageKey(c);
	return key ? (STANDALONE_RULES[key] ?? null) : null;
}

function pageChallenge(c: RenderContext): Challenge | null {
	const key = pageKey(c);
	return key ? challengeFor(key) : null;
}

/** The reward card a standalone page's scenario grants, with the subject's unlocks of it. */
/** Every reward card, as Log-only mode counts them when it is on. */
function rewardsOf(c: RenderContext): RewardUnlock[] {
	return c.ctx.logOnly ? c.payload.rewardsFromLog : c.payload.rewards;
}

/** The reward cards the page's campaign grants. */
function campaignRewards(c: RenderContext): RewardUnlock[] {
	return c.family ? rewardsOf(c).filter((r) => r.catalogue === c.family) : [];
}

function pageReward(c: RenderContext): RewardUnlock | null {
	const stat = c.ctx.standalone;
	const catalogue = stat && getCampaignLog(stat.catalogueCode)?.db.code;
	if (!stat || !catalogue) return null;
	return (
		rewardsOf(c).find((r) => r.catalogue === catalogue && r.scenario === stat.scenario) ?? null
	);
}
