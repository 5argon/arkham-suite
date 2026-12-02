import { BasicAction, CardType, Product, Slot } from '@5argon/arkham-kohaku';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { mergeStandaloneUsage } from '$lib/campaign/outcomes/standalone-usage';
import type { RewardUnlock } from '$lib/campaign/rewards/rewards';
import { challengeFor } from '$lib/campaign/profile/widgets/standalone/layout';
import { standaloneKey, type StandalonePageBlob } from '$lib/campaign/standalones/define';
import type { StandaloneRules } from '$lib/campaign/standalones/rules';
import { STANDALONE_RULES } from '$lib/campaign/standalones/rules-registry';
import type { Challenge, ChallengeBlob } from '$lib/campaign/standalones/side/challenges';
import { cardByCode } from '$lib/card-data';
import { trackedTierList } from '$lib/campaign/records/tracking';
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
	isResearched,
	isSkillCard,
	levelBetween,
	isMultiClass,
	hasTag,
	hasCuratedTag,
	hasAction,
	spellAssetWithAction,
	hasTrait,
	covenantCards,
	ownedSpotlights,
	maskCards,
	eoteLevelOneSkills,
	multiClassTalents,
	synergyCards,
	footwearCards,
	xpCards,
	typeWithTrait,
	type EligibilityCardId,
	type SpotlightCard
} from '$lib/campaign/utils/card-filters';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { ClearGridRow } from '$lib/campaign/outcomes/clear-status';
import { playedFamiliesFrom } from '$lib/campaign/profile/profile-slugs';
import { campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { campaignCodeForFamily } from '$lib/components/campaign/campaign-identity';
import { shows, type DifficultyTier } from '$lib/campaign/profile/profile-settings';
import type { CardCount, ProfilePayload } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';
import AllAchievements from '../campaigns/AllAchievements.svelte';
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
import StandaloneEndings from '../standalones/StandaloneEndings.svelte';
import ChallengeAdvanced from '../standalones/side/ChallengeAdvanced.svelte';
import ChallengeScore from '../standalones/side/ChallengeScore.svelte';
import { standaloneText } from '../standalones/side/text';
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import {
	PLAYER_CLASSES,
	canonCardCode,
	hasDeckbuildingChoice,
	investigatorName,
	parallelPrinting,
	type PlayerCardType
} from '$lib/campaign/decks/card-identity';
import {
	basicWeaknessPool,
	cardInsights,
	ownedCanonCards,
	topBySlot,
	productItems,
	rankedCards,
	shareFigures,
	shareTiles,
	utilizationItems,
	weaknessChapters
} from '$lib/campaign/decks/card-views';
import {
	careerOf,
	countedDecks,
	deckListing,
	deckRecordLines,
	scopedCareers,
	scopedDecks,
	scopedSums,
	type CountedDecks,
	type DeckScope,
	type DeckSource
} from '$lib/campaign/decks/deck-views';
import {
	classAffinities,
	investigatorFates,
	ownedInvestigatorRoster,
	playedOf,
	statAverages
} from '$lib/campaign/decks/investigator-views';
import { CardCountList, InvestigatorRows, LitTileGrid } from '../_primitives';
import CardSlotsView from '../cards/CardSlotsView.svelte';
import BasicWeaknessesView from '../cards/BasicWeaknessesView.svelte';
import PlayerCardUsageView from '../cards/PlayerCardUsageView.svelte';
import CardStaplesView from '../cards/CardStaplesView.svelte';
import XpSpendingView from '../cards/XpSpendingView.svelte';
import DeckIconsView from '../decks/DeckIconsView.svelte';
import DeckRecordsView from '../decks/DeckRecordsView.svelte';
import InvestigatorCareerView from '../investigators/InvestigatorCareerView.svelte';
import ClassAffinityView from '../investigators/ClassAffinityView.svelte';
import InvestigatorFatesView from '../investigators/InvestigatorFatesView.svelte';
import InvestigatorMainsView from '../investigators/InvestigatorMainsView.svelte';
import InvestigatorUsageView from '../investigators/InvestigatorUsageView.svelte';
import InvestigatorSkillsView from '../investigators/InvestigatorSkillsView.svelte';
import InvestigatorTableView from '../investigators/InvestigatorTableView.svelte';
import InvestigatorVersionsView from '../investigators/InvestigatorVersionsView.svelte';
import InvestigatorYearsView from '../investigators/InvestigatorYearsView.svelte';
import InvestigatorDecksView from '../investigators/detail/InvestigatorDecksView.svelte';
import InvestigatorHeaderView from '../investigators/detail/InvestigatorHeaderView.svelte';

/** Whether a deck-page widget shows what comes from campaign records (wins, endings). */
const campaignsShown = (c: RenderContext): boolean => shows('campaigns', c.payload.settings);

/** How many rows the lists without a count option show. */
const PER_SLOT = 3;
const PARTNERS = 6;

/** The slot's item count, else the fallback its definition declares. */
function count(c: RenderContext): number {
	if (typeof c.slot.config?.count === 'number') return c.slot.config.count;
	const option = c.def.config?.find((o) => o.kind === 'count');
	return option?.kind === 'count' ? option.fallback : 0;
}
const classOf = (c: RenderContext) => c.def.variantClass ?? c.classFilter;

/** Whether a family is in the chapter; every family when no chapter is given. Chapter One includes
 *  its Return-to boxes. */
function inChapter(family: string, chapter?: 1 | 2): boolean {
	if (chapter === undefined) return true;
	const group = campaignGroupOf(campaignCodeForFamily(family));
	return chapter === 2
		? group === 'chapterTwo'
		: group === 'chapterOne' || group === 'chapterOneReturnTo';
}

function clearGrid(
	rows: (p: ProfilePayload) => ClearGridRow[],
	title: (a: { cleared: number; total: number }) => string,
	chapter?: 1 | 2
): WidgetRenderer {
	const inChapterRow = (r: ClearGridRow) => inChapter(r.family, chapter);
	return widget(
		CampaignClearGrid,
		(c) => ({
			grid: c.slice(rows(c.payload)).filter(inChapterRow),
			trackedTiers: c.payload.settings.trackedTiers,
			endings: c.slice(c.payload.endings),
			playedFamilies: playedFamiliesFrom(c.payload.winLossRecord)
		}),
		(c) => {
			const tiers: DifficultyTier[] = trackedTierList(c.payload.settings.trackedTiers);
			const owned = c
				.slice(rows(c.payload))
				.filter(inChapterRow)
				.filter((r) => r.owned);
			const cleared = owned.filter((r) => tiers.some((t) => r.byTier[t] === 'cleared')).length;
			return title({ cleared, total: owned.length });
		}
	);
}

/** The decklists every share of the page is out of. */
const lists = (c: RenderContext): number => c.payload.deckCareer.totals.lists;

const utilization = (c: RenderContext, predicate: (card: Card) => boolean) => ({
	...utilizationItems(
		predicate,
		c.payload.cardStats,
		c.payload.settings.ownedProducts,
		c.classFilter
	),
	decksRunning: decksRunning(c)
});

/** Every owned card matching `predicate`, lit by use. */
const cardUtilization = (predicate: (card: Card) => boolean, kinds?: () => CardKinds) =>
	widget(CardUtilizationView, (c) => ({
		...utilization(c, predicate),
		oneClass: !!c.classFilter,
		kinds: kinds?.()
	}));

/** The same for a series of one product, in card number order. */
const seriesUtilization = (predicate: (card: Card) => boolean) =>
	widget(CardUtilizationView, (c) => ({ ...utilization(c, predicate), byNumber: true }));

const isNotAlly = (card: Card): boolean => !isAlly(card);

/** The non-core cards of a type the decks ran, per class; only those meeting `pred`. */
const ranksByClass = (type: PlayerCardType, pred: (card: Card) => boolean = () => true) =>
	widget(CardRankColumnsView, (c) => ({
		groups: PLAYER_CLASSES.map((cls) => ({
			key: cls,
			cls,
			label: m.shared_class({ class: cls }),
			ranks: rankedCards(c.payload.cardStats, { cls, type, core: false }).filter((r) =>
				pred(r.card)
			)
		})),
		count: count(c),
		decksRunning: decksRunning(c)
	}));

const COSTS = [
	{ key: 'low', label: () => m.cards_cost_range({ from: 0, to: 2 }), has: costsBetween(0, 2) },
	{ key: 'three', label: () => m.cards_cost({ cost: 3 }), has: costsBetween(3, 3) },
	{ key: 'high', label: () => m.cards_cost_over({ cost: 4 }), has: costsBetween(4, Infinity) }
];

/** The non-core cards of a type the decks ran, per resource cost; only those meeting `pred`. */
const ranksByCost = (type: PlayerCardType, pred: (card: Card) => boolean = () => true) =>
	widget(CardRankColumnsView, (c) => {
		const ranks = rankedCards(c.payload.cardStats, { type, core: false }).filter((r) =>
			pred(r.card)
		);
		return {
			groups: COSTS.map(({ key, label, has }) => ({
				key,
				label: label(),
				ranks: ranks.filter((r) => has(r.card))
			})),
			count: count(c),
			decksRunning: decksRunning(c)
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
		spotlights: ownedSpotlights(
			spotlights(),
			c.payload.cardStats,
			c.payload.settings.ownedProducts
		),
		cols: Math.min(cols, spotlights().length),
		cardStats: c.payload.cardStats,
		decksRunning: decksRunning(c)
	}));

const coreSetHistory = (product: Product) =>
	widget(CardUtilizationView, (c) => ({
		...productItems(product, c.payload.cardStats),
		decksRunning: decksRunning(c)
	}));

const spotlightWidgets = Object.fromEntries(
	Object.entries(SPOTLIGHT_WIDGETS).map(([id, w]) => [
		id,
		widget(CardSpotlightView, (c) => {
			const spotlights = w.spotlights();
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

/** The decks a widget covers on its page: one investigator's, one class's, or all of them. */
const scopeOf = (c: RenderContext): DeckScope => ({
	cls: c.investigator ? null : (classOf(c) ?? null),
	investigator: c.investigator
});

/** The investigator roster of the widget's page: owned or played, of the page's class. */
const rosterOf = (c: RenderContext) =>
	ownedInvestigatorRoster(
		c.payload.settings.ownedProducts,
		scopeOf(c).cls,
		c.payload.investigatorCareers
	);

/** The basic weaknesses there are to draw: owned or drawn. */
const weaknessPool = (c: RenderContext) =>
	basicWeaknessPool(
		c.payload.settings.ownedProducts,
		c.payload.weaknessDraws.map((w) => w.code)
	);

/** The cards the decks ran, narrowed to the page's card class and the widget's card type, and to
 *  the cards with a core set printing or those without when `core` is given. */
const ranksOf = (c: RenderContext, type: PlayerCardType | null = null, core?: boolean) =>
	rankedCards(c.payload.cardStats, { cls: c.classFilter, type, core });

const investigatorMains = widget(InvestigatorMainsView, (c) => ({
	careers: scopedCareers(c.payload, scopeOf(c)),
	count: count(c),
	campaigns: campaignsShown(c)
}));

/** Where a count finds its decks; an investigator's page counts theirs. */
const deckSource = (c: RenderContext): DeckSource => ({
	decks: c.investigator ? scopedDecks(c.payload, scopeOf(c)) : c.payload.deckHistory,
	campaigns: campaignsShown(c)
});

/** The decks behind a card's count, for the count to open. */
const decksRunning =
	(c: RenderContext) =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const total = c.investigator
			? careerOf(c.payload, c.investigator)?.cards.find((x) => x.code === code)?.decks
			: c.payload.cardStats[code]?.decks;
		return countedDecks(deckSource(c), total ?? 0, (d) => d.cards.includes(code));
	};

/** An investigator's own list of cards (favourites, purchases), each a share of their decklists. */
const investigatorCards = (pick: 'cards' | 'bought', empty: () => string): WidgetRenderer =>
	widget(CardCountList, (c) => {
		const career = careerOf(c.payload, c.investigator);
		return {
			items: shareFigures(career?.[pick] ?? [], career?.totals.lists ?? 0),
			empty: empty(),
			// What was bought is not what a deck ran, so a purchase opens nothing.
			decksRunning: pick === 'cards' ? decksRunning(c) : undefined
		};
	});

export const SHARED_RENDERERS: Record<string, WidgetRenderer> = {
	overview: widget(SingleCampaignSummary, (c) => ({
		record: c.pick(c.payload.winLossRecord),
		clear: c.pick(c.payload.clearGrid),
		endings: c.pick(c.payload.endings),
		trackedTiers: c.payload.settings.trackedTiers,
		logOnly: c.ctx.logOnly
	})),
	resolutionCoverage: widget(ResolutionCoverage, (c) => ({ scenarios: c.ctx.scenarios })),
	campaignsPlayed: widget(CampaignsPlayedView, (c) => ({ campaigns: c.payload.campaigns })),
	campaignOverview: widget(
		CampaignOverview,
		(c) => ({
			grid: c.slice(c.payload.clearGrid),
			winLoss: c.slice(c.payload.winLossRecord),
			endings: c.slice(c.payload.endings),
			campaigns: c.payload.campaigns,
			trackedTiers: c.payload.settings.trackedTiers,
			playedFamilies: playedFamiliesFrom(c.payload.winLossRecord),
			logOnly: c.ctx.logOnly
		}),
		(c) => {
			const shown = c.slice(c.payload.clearGrid).filter((r) => r.owned || r.plays > 0);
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
	clearGrid: clearGrid((p) => p.clearGrid, m.framework_title_clear_grid),
	clearGridChapterOne: clearGrid((p) => p.clearGrid, m.framework_title_clear_grid_chapter_one, 1),
	clearGridChapterTwo: clearGrid((p) => p.clearGrid, m.framework_title_clear_grid_chapter_two, 2),
	soloClearGrid: clearGrid((p) => p.soloClearGrid, m.framework_title_solo_clear_grid),
	trueSoloClearGrid: clearGrid((p) => p.trueSoloClearGrid, m.framework_title_true_solo_clear_grid),
	calendar: widget(CalendarTimeline, (c) => ({ calendar: c.slice(c.payload.calendar) })),
	traumaTally: widget(TraumaTallyView, (c) => ({ tally: c.payload.traumaTally, family: c.family })),
	winLossRecord: widget(
		WinLossRecordView,
		(c) => ({ records: c.slice(c.payload.winLossRecord), showFamilyName: !c.family }),
		(c) =>
			m.framework_title_win_loss({
				wins: c.payload.summary.totalWins,
				plays: c.payload.summary.totalPlays
			})
	),
	achievements: widget(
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
	allAchievements: widget(
		AllAchievements,
		(c) => ({ families: c.payload.achievements.families }),
		(c) =>
			m.framework_title_all_achievements({
				earned: c.payload.summary.achievementsEarned,
				total: c.payload.summary.achievementsTotal
			})
	),
	scenarioXp: widget(ScenarioXpView, (c) => ({
		scenarios: c.slice(c.payload.scenarios),
		showFamilyName: !c.family
	})),
	specialInteractions: widget(SpecialInteractions, (c) => ({
		special: c.pick(c.payload.specialInteractions)
	})),
	standaloneUsage: widget(StandaloneUsageView, (c) => ({
		rows: c.family
			? (c.pick(c.payload.standaloneUsage)?.standalones ?? [])
			: mergeStandaloneUsage(c.payload.standaloneUsage),
		family: c.family
	})),
	rewardsUnlocked: widget(RewardCards, (c) => ({
		rewards: (c.payload.rewards ?? []).filter(
			(r) =>
				r.earned.total > 0 ||
				isCardOwned(cardByCode(r.code)?.product, c.payload.settings.ownedProducts)
		)
	})),
	standaloneSources: widget(StandaloneSources, (c) => ({ stat: c.ctx.standalone })),
	standaloneEndings: widget(StandaloneEndings, (c) => ({
		rules: pageRules(c),
		tallies: (c.blob as StandalonePageBlob | null)?.endings ?? null
	})),
	standaloneCards: widget(StandaloneCards, (c) => ({
		rules: pageRules(c),
		tallies: (c.blob as StandalonePageBlob | null)?.cards ?? null,
		earned: (c.blob as StandalonePageBlob | null)?.cardsEarned ?? 0
	})),
	challengeAdvanced: widget(ChallengeAdvanced, (c) => ({
		challenge: pageChallenge(c),
		blob: c.blob as ChallengeBlob | null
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
	standaloneOverview: widget(StandaloneOverview, (c) => ({ stat: c.ctx.standalone })),
	standaloneReward: widget(StandaloneReward, (c) => ({ reward: pageReward(c) })),
	standalonePlays: widget(StandalonePlays, (c) => ({
		stat: c.ctx.standalone,
		logOnly: c.ctx.logOnly
	})),
	standaloneDeckXp: widget(StandaloneDeckXp, (c) => ({ stat: c.ctx.standalone })),

	cardInsights: widget(CardInsightsView, (c) => ({
		insights: cardInsights(c.payload.cardStats, c.payload.settings.ownedProducts, c.classFilter),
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
	circleUndoneMultiClass: seriesUtilization(hasCuratedTag('circleUndoneMultiClass')),
	multiClassAccess: widget(MultiClassAccessView, (c) => ({
		cards: ownedCanonCards(c.payload.settings.ownedProducts, null).filter(isMultiClass),
		access: c.payload.multiClassAccess,
		source: deckSource(c)
	})),
	researchedCards: cardUtilization(isResearched),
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
	tarotCards: cardUtilization(hasCuratedTag('tarot')),
	multiClassTalents: cardScans(multiClassTalents),
	maskCards: cardScans(maskCards, 6),
	eoteLevelOneSkills: cardScans(eoteLevelOneSkills),
	synergyCards: cardScans(synergyCards, 6),
	xpCards: cardScans(xpCards),
	healingCards: cardUtilization(hasTag('hd', 'hh'), () => ({
		label: m.cards_extra_heals(),
		choices: [
			{ value: 'both', label: m.cards_extra_both(), has: hasTag('hd', 'hh') },
			{ value: 'damage', label: m.cards_extra_heals_damage(), has: hasTag('hd') },
			{ value: 'horror', label: m.cards_extra_heals_horror(), has: hasTag('hh') }
		]
	})),
	blessCurseCards: cardUtilization(hasCuratedTag('bless', 'curse'), () => ({
		label: m.cards_extra_tokens(),
		choices: [
			{ value: 'both', label: m.cards_extra_both(), has: hasCuratedTag('bless', 'curse') },
			{ value: 'bless', label: m.cards_extra_tokens_bless(), has: hasCuratedTag('bless') },
			{ value: 'curse', label: m.cards_extra_tokens_curse(), has: hasCuratedTag('curse') }
		]
	})),
	blessedCursedCards: cardUtilization(hasTrait('blessed', 'cursed'), () => ({
		label: m.cards_extra_traits(),
		choices: [
			{ value: 'both', label: m.cards_extra_both(), has: hasTrait('blessed', 'cursed') },
			{ value: 'blessed', label: m.cards_extra_traits_blessed(), has: hasTrait('blessed') },
			{ value: 'cursed', label: m.cards_extra_traits_cursed(), has: hasTrait('cursed') }
		]
	})),
	doomPlayCards: cardUtilization(hasCuratedTag('doomPlay')),
	parleyCards: cardUtilization(hasTag('pa')),
	sealCards: cardUtilization(hasTag('se')),
	firearmSupportCards: cardUtilization(hasTag('fa')),
	specialistCards: widget(SpecialistCardsView, (c) => ({
		specialistUsage: c.payload.specialistUsage,
		roster: rosterOf(c).map((r) => r.card),
		ownedProducts: c.payload.settings.ownedProducts,
		source: deckSource(c)
	})),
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
					has: hasAction(BasicAction.Fight)
				},
				{
					value: 'investigate',
					label: m.cards_asset_actions_investigate(),
					has: hasAction(BasicAction.Investigate)
				},
				{
					value: 'evade',
					label: m.cards_asset_actions_evade(),
					has: hasAction(BasicAction.Evade)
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
	resourceTalents: cardUtilization(hasCuratedTag('resourceTalent')),
	bodyAssets: cardUtilization(hasSlot(Slot.Body)),
	eventsByClass: ranksByClass('event'),
	eventsByCost: ranksByCost('event'),
	tacticEvents: cardUtilization(typeWithTrait(CardType.Event, 'tactic')),
	insightEvents: cardUtilization(typeWithTrait(CardType.Event, 'insight')),
	trickEvents: cardUtilization(typeWithTrait(CardType.Event, 'trick')),
	spiritEvents: cardUtilization(typeWithTrait(CardType.Event, 'spirit')),
	fortuneEvents: cardUtilization(typeWithTrait(CardType.Event, 'fortune')),
	boldFatedEvents: cardUtilization(typeWithTrait(CardType.Event, 'bold', 'fated')),
	doubleEvents: cardUtilization(typeWithTrait(CardType.Event, 'double')),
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
			chapters: weaknessChapters(
				weaknessPool(c),
				c.payload.weaknessDraws,
				c.payload.settings.ownedProducts
			)
		}),
		(c) =>
			m.framework_title_basic_weaknesses({
				drawn: c.payload.weaknessDraws.length,
				total: weaknessPool(c).length
			})
	),
	playerCardUsage: widget(PlayerCardUsageView, (c) => ({
		cardStats: c.payload.cardStats,
		ownedProducts: c.payload.settings.ownedProducts,
		cls: scopeOf(c).cls,
		decksRunning: decksRunning(c)
	})),
	deckIcons: widget(DeckIconsView, (c) => ({ totals: scopedSums(c.payload, scopeOf(c)).totals })),

	// A deck is named only when its campaign is listed on the profile, or it has none.
	deckRecords: widget(DeckRecordsView, (c) => ({
		lines: deckRecordLines(scopedDecks(c.payload, scopeOf(c)).filter((d) => d.campaign || d.free)),
		campaigns: campaignsShown(c)
	})),

	investigatorCareer: widget(InvestigatorCareerView, (c) => {
		const scope = scopeOf(c);
		const roster = rosterOf(c);
		return {
			sums: scopedSums(c.payload, scope),
			played: playedOf(roster),
			roster: roster.length,
			classes: scope.cls ? null : c.payload.deckCareer.classes,
			campaigns: campaignsShown(c)
		};
	}),
	investigatorMains,
	// No Neutral variant: too few neutral investigators.
	...Object.fromEntries(
		PLAYER_CLASSES.filter((cls) => cls !== 'neutral').map((cls) => [
			`investigatorMains_${cls}`,
			investigatorMains
		])
	),
	classAffinity: widget(ClassAffinityView, (c) => ({
		classes: classAffinities(c.payload),
		campaigns: campaignsShown(c)
	})),
	investigatorSkills: widget(InvestigatorSkillsView, (c) => ({
		averages: statAverages(scopedCareers(c.payload, scopeOf(c)), rosterOf(c))
	})),
	investigatorUsage: widget(InvestigatorUsageView, (c) => ({
		ownedProducts: c.payload.settings.ownedProducts,
		cls: scopeOf(c).cls,
		careers: c.payload.investigatorCareers
	})),
	investigatorTable: widget(InvestigatorTableView, (c) => ({
		careers: scopedCareers(c.payload, scopeOf(c)),
		campaigns: campaignsShown(c)
	})),
	investigatorYears: {
		...widget(InvestigatorYearsView, (c) => ({ years: c.payload.deckCareer.years })),
		skip: (c) => c.payload.datesStripped === true
	},
	investigatorFates: widget(InvestigatorFatesView, (c) => ({
		fates: investigatorFates(scopedCareers(c.payload, scopeOf(c)))
	})),
	// One investigator's partners are theirs; a page of several counts each shared campaign once.
	investigatorPartners: widget(InvestigatorRows<CardCount>, (c) => ({
		items: c.investigator
			? (careerOf(c.payload, c.investigator)?.partners ?? [])
			: c.payload.partners.slice(0, PARTNERS),
		figure: (p) => m.investigators_partners_campaigns({ count: p.decks }),
		empty: m.investigators_partners_empty()
	})),
	investigatorVersions: {
		...widget(InvestigatorVersionsView, (c) => ({
			careers: scopedCareers(c.payload, scopeOf(c)),
			investigator: c.investigator
		})),
		// An investigator's page shows it only for one with a parallel or a deckbuilding choice.
		skip: (c) =>
			!!c.investigator &&
			!parallelPrinting(c.investigator) &&
			!hasDeckbuildingChoice(c.investigator) &&
			!careerOf(c.payload, c.investigator)?.choices.length
	},
	investigatorHeader: widget(
		InvestigatorHeaderView,
		(c) => ({
			card: cardByCode(c.investigator ?? '') ?? null,
			career: careerOf(c.payload, c.investigator) ?? null,
			campaigns: campaignsShown(c)
		}),
		(c) => (c.investigator ? investigatorName(c.investigator) : c.def.label())
	),
	investigatorDecks: widget(InvestigatorDecksView, (c) => ({
		listing: deckListing(scopedDecks(c.payload, scopeOf(c))),
		campaigns: campaignsShown(c)
	})),
	investigatorFavoriteCards: investigatorCards('cards', m.decks_no_lists),
	investigatorPurchases: investigatorCards('bought', m.cards_purchases_empty),
	investigatorWeaknesses: widget(LitTileGrid, (c) => {
		const career = careerOf(c.payload, c.investigator);
		return {
			layout: 'flex' as const,
			tiles: shareTiles(career?.weaknesses ?? [], career?.totals.lists ?? 0),
			empty: m.investigators_weaknesses_empty()
		};
	})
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
function pageReward(c: RenderContext): RewardUnlock | null {
	const stat = c.ctx.standalone;
	const catalogue = stat && getCampaignLog(stat.catalogueCode)?.db.code;
	if (!stat || !catalogue) return null;
	return (
		(c.payload.rewards ?? []).find(
			(r) => r.catalogue === catalogue && r.scenario === stat.scenario
		) ?? null
	);
}
