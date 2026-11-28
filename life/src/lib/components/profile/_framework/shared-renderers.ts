import { Product, type Campaign } from '@5argon/arkham-kohaku';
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
import { buildableArchetypes } from '$lib/campaign/decks/archetypes';
import {
	insightRows,
	isExceptional,
	isLevel5,
	isPermanent,
	isResearched,
	isSkillCard,
	ownedPlayerCards
} from '$lib/campaign/utils/card-filters';
import type { ClearGridRow } from '$lib/campaign/outcomes/clear-status';
import { playedCampaignList, playedFamiliesFrom } from '$lib/campaign/profile/profile-slugs';
import { GROUPED_CAMPAIGNS, campaignGroupOf } from '$lib/campaign/utils/campaign-group';
import { campaignCodeForFamily } from '$lib/components/campaign/campaign-identity';
import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
import type { ProfilePayload } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';
import AllAchievements from '../campaigns/AllAchievements.svelte';
import CampaignTiles from '../campaigns/CampaignTiles.svelte';
import TraumaTallyView from '../campaigns/TraumaTallyView.svelte';
import WinLossRecordView from '../campaigns/WinLossRecordView.svelte';
import ProfileAchievements from '../campaigns/campaign/ProfileAchievements.svelte';
import ResolutionCoverage from '../campaigns/campaign/ResolutionCoverage.svelte';
import ScenarioXpView from '../campaigns/campaign/ScenarioXpView.svelte';
import SingleCampaignSummary from '../campaigns/campaign/SingleCampaignSummary.svelte';
import SpecialInteractions from '../campaigns/campaign/SpecialInteractions.svelte';
import CardInsightsView from '../cards/CardInsightsView.svelte';
import CardSpotlightView from '../cards/CardSpotlightView.svelte';
import CardUtilizationView from '../cards/CardUtilizationView.svelte';
import MostUsedNonCoreView from '../cards/MostUsedNonCoreView.svelte';
import SpecialistCardsView from '../cards/class/SpecialistCardsView.svelte';
import CharismaRelicView from '../cards/core/CharismaRelicView.svelte';
import CoreSetHistoryView from '../cards/core/CoreSetHistoryView.svelte';
import CoreSetUsedOnceView from '../cards/core/CoreSetUsedOnceView.svelte';
import CustomizableCardsView from '../cards/keywords/CustomizableCardsView.svelte';
import ViciousBlowDeductionView from '../cards/skill/ViciousBlowDeductionView.svelte';
import { SPOTLIGHT_WIDGETS } from '../cards/spotlight-widgets';
import CalendarTimeline from '../home/CalendarTimeline.svelte';
import CampaignClearGrid from '../home/CampaignClearGrid.svelte';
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
import {
	basicWeaknessPool,
	productUsage,
	rankedCards,
	type CardTypeFilter
} from '$lib/campaign/decks/card-views';
import {
	deckRecordLines,
	roleShares,
	scopedCareers,
	scopedDecks,
	scopedSums,
	tablePartners,
	type DeckScope
} from '$lib/campaign/decks/deck-views';
import {
	classAffinities,
	investigatorRoster,
	playedOf,
	statAverages
} from '$lib/campaign/decks/investigator-views';
import { cardTags } from '$lib/campaign/decks/card-roles';
import { THEME_CARDS } from '$lib/campaign/profile/widgets/shared';
import BasicWeaknessesView from '../cards/BasicWeaknessesView.svelte';
import CampaignCardsView from '../cards/CampaignCardsView.svelte';
import CardClassUsersView from '../cards/CardClassUsersView.svelte';
import CardCyclesView from '../cards/CardCyclesView.svelte';
import CardExiledView from '../cards/CardExiledView.svelte';
import CardLoadoutView from '../cards/CardLoadoutView.svelte';
import CardRankListView from '../cards/CardRankListView.svelte';
import CardRankWallView from '../cards/CardRankWallView.svelte';
import CardStaplesView from '../cards/CardStaplesView.svelte';
import CardTraitsView from '../cards/CardTraitsView.svelte';
import XpSpendingView from '../cards/XpSpendingView.svelte';
import DeckArchetypesView from '../decks/DeckArchetypesView.svelte';
import DeckIconsView from '../decks/DeckIconsView.svelte';
import DeckPlaystyleView from '../decks/DeckPlaystyleView.svelte';
import DeckRecordsView from '../decks/DeckRecordsView.svelte';
import DeckShapeView from '../decks/DeckShapeView.svelte';
import InvestigatorCareerView from '../investigators/InvestigatorCareerView.svelte';
import ClassAffinityView from '../investigators/ClassAffinityView.svelte';
import InvestigatorFatesView from '../investigators/InvestigatorFatesView.svelte';
import InvestigatorMainsView from '../investigators/InvestigatorMainsView.svelte';
import InvestigatorPartnersView from '../investigators/InvestigatorPartnersView.svelte';
import InvestigatorRosterView from '../investigators/InvestigatorRosterView.svelte';
import InvestigatorSkillsView from '../investigators/InvestigatorSkillsView.svelte';
import InvestigatorTableView from '../investigators/InvestigatorTableView.svelte';
import InvestigatorVersionsView from '../investigators/InvestigatorVersionsView.svelte';
import InvestigatorYearsView from '../investigators/InvestigatorYearsView.svelte';
import InvestigatorCardsView from '../investigators/detail/InvestigatorCardsView.svelte';
import InvestigatorDecksView from '../investigators/detail/InvestigatorDecksView.svelte';
import InvestigatorHeaderView from '../investigators/detail/InvestigatorHeaderView.svelte';
import InvestigatorSpecialtiesView from '../investigators/detail/InvestigatorSpecialtiesView.svelte';
import InvestigatorWeaknessesView from '../investigators/detail/InvestigatorWeaknessesView.svelte';

const count = (c: RenderContext, fallback: number) =>
	typeof c.slot.config?.count === 'number' ? c.slot.config.count : fallback;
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

/** Campaign order: Chapter One, its Return-to boxes, then Chapter Two; anything else last. */
function campaignOrder(family: string): number {
	const i = GROUPED_CAMPAIGNS.indexOf(campaignCodeForFamily(family) as Campaign);
	return i < 0 ? Number.MAX_SAFE_INTEGER : i;
}

function campaignTiles(title: (a: { count: number }) => string, chapter?: 1 | 2): WidgetRenderer {
	const campaigns = (c: RenderContext) =>
		playedCampaignList(c.payload.winLossRecord)
			.filter((p) => inChapter(p.family, chapter))
			.sort((a, b) => campaignOrder(a.family) - campaignOrder(b.family));
	return widget(
		CampaignTiles,
		(c) => ({ campaigns: campaigns(c) }),
		(c) => title({ count: campaigns(c).length })
	);
}

const cardUtilization = (predicate: typeof isPermanent) =>
	widget(CardUtilizationView, (c) => ({
		predicate,
		cardUsage: c.payload.cardUsage,
		ownedProducts: c.payload.settings.ownedProducts,
		classFilter: c.classFilter
	}));

const themeWidgets = Object.fromEntries(
	THEME_CARDS.map((theme) => [
		`${theme}Cards`,
		cardUtilization((card) => cardTags(card.code).has(theme))
	])
);

const spotlightWidgets = Object.fromEntries(
	Object.entries(SPOTLIGHT_WIDGETS).map(([id, w]) => [
		id,
		widget(CardSpotlightView, (c) => {
			const spotlights = w.spotlights();
			return {
				spotlights,
				cols: w.cols,
				cardUsage: c.payload.cardUsage,
				rows: insightRows(w.rows(spotlights), c.payload.insightDecks, c.payload.totalDecks)
			};
		})
	])
);

const favoriteCard = widget(MostUsedNonCoreView, (c) => ({
	cardUsage: c.payload.cardUsage,
	ownedProducts: c.payload.settings.ownedProducts,
	classFilter: classOf(c),
	count: count(c, 10)
}));

/** The decks a widget covers on its page: one investigator's, one class's, or all of them. */
const scopeOf = (c: RenderContext): DeckScope => ({
	cls: c.investigator ? null : (classOf(c) ?? null),
	investigator: c.investigator
});
const isScoped = (c: RenderContext): boolean => !!scopeOf(c).cls || !!scopeOf(c).investigator;

/** The investigator roster of the widget's page: owned or played, of the page's class. */
const rosterOf = (c: RenderContext) =>
	investigatorRoster(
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

/** The cards the decks ran, narrowed to the page's card class and the widget's card type. */
const ranksOf = (c: RenderContext, type: CardTypeFilter | null = c.def.variantType ?? null) =>
	rankedCards(c.payload.cardStats, { cls: c.classFilter, type });

const investigatorMains = widget(InvestigatorMainsView, (c) => ({
	careers: scopedCareers(c.payload, scopeOf(c)),
	count: count(c, 6)
}));

const cardRankList = (mode: 'bought' | 'cut' | 'pick') =>
	widget(CardRankListView, (c) => ({
		ranks: ranksOf(c),
		mode,
		count: count(c, 10),
		lists: c.payload.deckCareer.totals.lists
	}));

const cardRankWall = widget(CardRankWallView, (c) => ({ ranks: ranksOf(c), count: count(c, 10) }));

const cardTraits = widget(CardTraitsView, (c) => ({ ranks: ranksOf(c), tone: c.classFilter }));

/** An investigator's own list of cards (favourites, purchases, weaknesses). */
const investigatorCards = (
	pick: 'cards' | 'bought',
	empty: () => string
): WidgetRenderer =>
	widget(InvestigatorCardsView, (c) => {
		const career = c.payload.investigatorCareers.find((i) => i.code === c.investigator);
		return { cards: career?.[pick] ?? [], decks: career?.decks ?? 0, empty: empty() };
	});

const PLAYER_CLASSES = ['guardian', 'seeker', 'rogue', 'mystic', 'survivor', 'neutral'];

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
	campaignTiles: campaignTiles(m.framework_title_campaign_tiles),
	campaignTilesChapterOne: campaignTiles(m.framework_title_campaign_tiles_chapter_one, 1),
	campaignTilesChapterTwo: campaignTiles(m.framework_title_campaign_tiles_chapter_two, 2),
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
			(r) => r.earned.total > 0 || owns(c.payload.settings.ownedProducts, r.code)
		)
	})),
	standaloneSources: widget(StandaloneSources, (c) => ({ stat: c.ctx.standalone })),
	standaloneEndings: widget(StandaloneEndings, (c) => ({
		rules: pageRules(c),
		tallies: (c.blob as StandalonePageBlob | null)?.endings ?? null
	})),
	standaloneCards: widget(StandaloneCards, (c) => ({
		rules: pageRules(c),
		tallies: (c.blob as StandalonePageBlob | null)?.cards ?? null
	})),
	challengeAdvanced: widget(ChallengeAdvanced, (c) => ({
		challenge: pageChallenge(c),
		blob: c.blob as ChallengeBlob | null
	})),
	challengeScore: widget(
		ChallengeScore,
		(c) => ({
			challenge: pageChallenge(c),
			scores: (c.blob as ChallengeBlob | null)?.scores ?? null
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
		cardUsage: c.payload.cardUsage,
		ownedProducts: c.payload.settings.ownedProducts,
		classFilter: c.classFilter
	})),
	favoriteCard,
	...Object.fromEntries(PLAYER_CLASSES.map((cls) => [`favoriteCard_${cls}`, favoriteCard])),
	cardHistory: widget(CoreSetHistoryView, (c) => ({
		product: Product.RevisedCoreSet,
		cardUsage: c.payload.cardUsage
	})),
	cardHistory2026: widget(CoreSetHistoryView, (c) => ({
		product: Product.CoreSet2026,
		cardUsage: c.payload.cardUsage
	})),
	cardHistoryOnce: widget(CoreSetUsedOnceView, (c) => ({
		product: Product.RevisedCoreSet,
		usedOnce: c.payload.usedOnce
	})),
	cardHistoryOnce2026: widget(CoreSetUsedOnceView, (c) => ({
		product: Product.CoreSet2026,
		usedOnce: c.payload.usedOnce
	})),
	permanentCards: cardUtilization(isPermanent),
	exceptionalCards: cardUtilization(isExceptional),
	level5Cards: cardUtilization(isLevel5),
	researchedCards: cardUtilization(isResearched),
	skillCards: cardUtilization(isSkillCard),
	customizableCards: widget(CustomizableCardsView, (c) => ({
		customizableUsage: c.payload.customizableUsage,
		classFilter: c.classFilter
	})),
	specialistCards: widget(SpecialistCardsView, (c) => ({
		specialistUsage: c.payload.specialistUsage
	})),
	...spotlightWidgets,
	...themeWidgets,
	charismaRelic: widget(CharismaRelicView, (c) => ({
		cardUsage: c.payload.cardUsage,
		insightDecks: c.payload.insightDecks,
		totalDecks: c.payload.totalDecks,
		charismaTopDecks: c.payload.charismaTopDecks,
		relicTopDecks: c.payload.relicTopDecks
	})),
	viciousBlowDeduction: widget(ViciousBlowDeductionView, (c) => ({
		cardUsage: c.payload.cardUsage,
		eligibilityInsights: c.payload.eligibilityInsights
	})),

	cardStaples: widget(CardStaplesView, (c) => ({
		byType: {
			asset: ranksOf(c, 'asset'),
			event: ranksOf(c, 'event'),
			skill: ranksOf(c, 'skill')
		},
		count: count(c, 5)
	})),
	cardTopAssets: cardRankWall,
	cardTopEvents: cardRankWall,
	cardTopSkills: cardRankWall,
	cardLoadout: widget(CardLoadoutView, (c) => ({ ranks: ranksOf(c, 'asset') })),
	cardTraits,
	cardTraitsAsset: cardTraits,
	cardTraitsEvent: cardTraits,
	cardTraitsSkill: cardTraits,
	cardPurchases: cardRankList('bought'),
	cardCuts: cardRankList('cut'),
	cardPickRate: cardRankList('pick'),
	xpSpending: widget(XpSpendingView, (c) => ({ sums: c.payload.deckCareer, ranks: ranksOf(c) })),
	basicWeaknesses: widget(
		BasicWeaknessesView,
		(c) => ({ pool: weaknessPool(c), draws: c.payload.weaknessDraws }),
		(c) =>
			m.framework_title_basic_weaknesses({
				drawn: c.payload.weaknessDraws.length,
				total: weaknessPool(c).length
			})
	),
	campaignCards: widget(CampaignCardsView, (c) => ({ cards: c.payload.campaignCards })),
	cardExiled: widget(CardExiledView, (c) => ({ exiled: c.payload.exiled })),
	cardCycles: widget(CardCyclesView, (c) => ({
		products: productUsage(c.payload.cardStats, c.payload.settings.ownedProducts)
	})),
	cardClassUsers: widget(CardClassUsersView, (c) => ({
		careers: c.payload.investigatorCareers,
		cls: c.classFilter ?? 'neutral'
	})),
	deckIcons: widget(DeckIconsView, (c) => ({ totals: scopedSums(c.payload, scopeOf(c)).totals })),

	deckPlaystyle: widget(DeckPlaystyleView, (c) => {
		const totals = scopedSums(c.payload, scopeOf(c)).totals;
		return {
			shares: roleShares(totals),
			reference: isScoped(c) ? roleShares(c.payload.deckCareer.totals) : null,
			lists: totals.lists
		};
	}),
	deckShape: widget(DeckShapeView, (c) => ({ totals: scopedSums(c.payload, scopeOf(c)).totals })),
	deckArchetypes: widget(DeckArchetypesView, (c) => {
		const sums = scopedSums(c.payload, scopeOf(c));
		return {
			archetypes: sums.archetypes,
			lists: sums.totals.lists,
			unmet: c.investigator
				? null
				: buildableArchetypes(ownedPlayerCards(c.payload.settings.ownedProducts, null))
		};
	}),
	// A deck is named only when its campaign is listed on the profile.
	deckRecords: widget(DeckRecordsView, (c) => ({
		lines: deckRecordLines(scopedDecks(c.payload, scopeOf(c)).filter((d) => d.campaign))
	})),

	investigatorCareer: widget(InvestigatorCareerView, (c) => {
		const scope = scopeOf(c);
		const roster = rosterOf(c);
		return {
			sums: scopedSums(c.payload, scope),
			played: playedOf(roster, c.payload.investigatorCareers),
			roster: roster.length,
			classes: scope.cls ? null : c.payload.deckCareer.classes
		};
	}),
	investigatorMains,
	...Object.fromEntries(
		PLAYER_CLASSES.map((cls) => [`investigatorMains_${cls}`, investigatorMains])
	),
	classAffinity: widget(ClassAffinityView, (c) => {
		const all = classAffinities(c.payload);
		const cls = classOf(c);
		return { classes: cls ? all.filter((a) => a.cls === cls) : all, lead: !cls };
	}),
	investigatorSkills: widget(InvestigatorSkillsView, (c) => ({
		averages: statAverages(scopedCareers(c.payload, scopeOf(c)), rosterOf(c))
	})),
	investigatorRoster: widget(InvestigatorRosterView, (c) => ({
		roster: rosterOf(c),
		careers: c.payload.investigatorCareers
	})),
	investigatorTable: widget(InvestigatorTableView, (c) => ({
		careers: scopedCareers(c.payload, scopeOf(c))
	})),
	investigatorYears: widget(InvestigatorYearsView, (c) => ({ years: c.payload.deckCareer.years })),
	investigatorFates: widget(InvestigatorFatesView, (c) => ({
		careers: scopedCareers(c.payload, scopeOf(c))
	})),
	investigatorPartners: widget(InvestigatorPartnersView, (c) => ({
		partners: tablePartners(scopedCareers(c.payload, scopeOf(c)), 6)
	})),
	investigatorVersions: widget(InvestigatorVersionsView, (c) => ({
		careers: scopedCareers(c.payload, scopeOf(c))
	})),
	investigatorHeader: widget(
		InvestigatorHeaderView,
		(c) => ({
			card: cardByCode(c.investigator ?? '') ?? null,
			career: c.payload.investigatorCareers.find((i) => i.code === c.investigator) ?? null
		}),
		(c) => cardByCode(c.investigator ?? '')?.name ?? c.def.label()
	),
	investigatorDecks: widget(InvestigatorDecksView, (c) => ({
		decks: scopedDecks(c.payload, scopeOf(c))
	})),
	investigatorSpecialties: widget(InvestigatorSpecialtiesView, (c) => {
		const career = c.payload.investigatorCareers.find((i) => i.code === c.investigator);
		return { specialties: career?.specialties ?? [], decks: career?.decks ?? 0 };
	}),
	investigatorFavoriteCards: investigatorCards('cards', m.investigators_cards_empty),
	investigatorPurchases: investigatorCards('bought', m.cards_purchases_empty),
	investigatorWeaknesses: widget(InvestigatorWeaknessesView, (c) => {
		const career = c.payload.investigatorCareers.find((i) => i.code === c.investigator);
		return { weaknesses: career?.weaknesses ?? [], decks: career?.decks ?? 0 };
	})
};

/** Whether the subject owns the product a reward card comes in: a locked reward from a product they
 *  don't own is not a gap to fill. `null` owns everything. */
function owns(ownedProducts: Product[] | null, code: string): boolean {
	const product = cardByCode(code)?.product;
	return ownedProducts == null || (product != null && ownedProducts.includes(product));
}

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
