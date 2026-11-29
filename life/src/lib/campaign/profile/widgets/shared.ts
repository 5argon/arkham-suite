/** Widgets that are not tied to one campaign, grouped by the page they belong to. A page's picker
 *  lists them in this order. */
import * as m from '$lib/paraglide/messages.js';
import { PLAYER_CLASSES } from '$lib/campaign/decks/card-identity';
import type { PaneId } from '../profile-settings';
import { DECK_PANES, type WidgetConfigOption, type WidgetDef } from '../widget-def';

const className = (cls: string) => m.shared_class({ class: cls });

/** A widget of the Player Cards and Investigators pages reads decks, which Log-only mode hides. */
const def = (
	id: string,
	label: () => string,
	panes: PaneId[],
	primaryPane: PaneId,
	rest: Partial<WidgetDef> = {}
): WidgetDef => ({
	id,
	label,
	panes,
	primaryPane,
	...((DECK_PANES as readonly PaneId[]).includes(primaryPane) ? { nonLog: 'full' as const } : {}),
	...rest
});

const CARD_PAGES: PaneId[] = ['cardsHome', 'cardClassDetail'];
const INVESTIGATOR_PAGES: PaneId[] = ['investigatorsHome', 'investigatorClassDetail'];
/** Every page a deck-wide widget can narrow to: all decks, a class's, or one investigator's. */
const DECK_PAGES: PaneId[] = [...INVESTIGATOR_PAGES, 'investigatorDetail', 'cardsHome'];
const topCount = (fallback: number): WidgetConfigOption[] => [
	{ kind: 'count', fallback, choices: [5, 10, 15] }
];
const wide = { fullWidth: true };
/** Sixes fill the two, three and six columns the cards lay out in. */
const MAINS_COUNT: WidgetConfigOption[] = [{ kind: 'count', fallback: 6, choices: [6, 12, 18] }];

/** Card themes with a widget of their own: every card of the theme, lit by use. */
export const THEME_CARDS = ['bless', 'curse', 'seal', 'bonded', 'myriad', 'exile'] as const;

export const SHARED_WIDGETS: WidgetDef[] = [
	def('overview', m.framework_label_overview, ['campaignDetail'], 'campaignDetail'),
	def(
		'resolutionCoverage',
		m.framework_label_resolution_coverage,
		['campaignDetail'],
		'campaignDetail',
		{
			nonLog: 'full'
		}
	),
	def('campaignTiles', m.framework_label_campaign_tiles, ['campaignsHome'], 'campaignsHome', wide),
	def(
		'campaignTilesChapterOne',
		m.framework_label_campaign_tiles_chapter_one,
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'campaignTilesChapterTwo',
		m.framework_label_campaign_tiles_chapter_two,
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'campaignsPlayed',
		m.profile_campaigns_played_title,
		['campaignsHome', 'home'],
		'campaignsHome'
	),
	def('clearGrid', m.framework_label_clear_grid, ['home', 'campaignsHome'], 'home', wide),
	def(
		'clearGridChapterOne',
		m.framework_label_clear_grid_chapter_one,
		['home', 'campaignsHome'],
		'home',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'clearGridChapterTwo',
		m.framework_label_clear_grid_chapter_two,
		['home', 'campaignsHome'],
		'home',
		{
			...wide,
			defaultHidden: true
		}
	),
	def('soloClearGrid', m.framework_label_solo_clear_grid, ['home', 'campaignsHome'], 'home', {
		...wide,
		defaultHidden: true
	}),
	def(
		'trueSoloClearGrid',
		m.framework_label_true_solo_clear_grid,
		['home', 'campaignsHome'],
		'home',
		{
			...wide,
			defaultHidden: true
		}
	),
	def('calendar', m.framework_label_calendar, ['home', 'campaignsHome'], 'home'),
	def('traumaTally', m.framework_label_trauma_tally, ['home', 'campaignsHome'], 'campaignsHome', {
		...wide,
		defaultHidden: true
	}),
	def('winLossRecord', m.framework_label_win_loss, ['campaignsHome'], 'campaignsHome'),
	def('achievements', m.framework_label_achievements, ['campaignDetail'], 'campaignDetail', wide),
	def(
		'allAchievements',
		m.framework_label_all_achievements,
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def('scenarioXp', m.framework_label_scenario_xp, ['campaignDetail'], 'campaignDetail', {
		nonLog: 'full'
	}),
	def(
		'specialInteractions',
		m.framework_label_special_interactions,
		['campaignDetail'],
		'campaignDetail'
	),
	def('standaloneUsage', m.framework_label_standalone_usage, ['home'], 'home'),
	def('rewardsUnlocked', m.framework_label_rewards_unlocked, ['home', 'campaignsHome'], 'home'),
	def(
		'standaloneOverview',
		m.framework_label_standalone_overview,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneReward',
		m.framework_label_standalone_reward,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneEndings',
		m.framework_label_standalone_endings,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneCards',
		m.framework_label_standalone_cards,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'challengeAdvanced',
		m.framework_label_challenge_advanced,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'challengeScore',
		m.framework_label_challenge_score,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneSources',
		m.framework_label_standalone_sources,
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standalonePlays',
		m.framework_label_standalone_plays,
		['standaloneDetail'],
		'standaloneDetail',
		{
			nonLog: 'partial'
		}
	),
	def(
		'standaloneDeckXp',
		m.framework_label_standalone_deck_xp,
		['standaloneDetail'],
		'standaloneDetail',
		{
			nonLog: 'full'
		}
	),

	def('cardInsights', m.framework_label_card_insights, CARD_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_card_insights_class
	}),
	def('favoriteCard', m.framework_label_favorite_card, ['home', ...CARD_PAGES], 'cardsHome', {
		...wide,
		classLabel: m.framework_label_favorite_card_class,
		config: topCount(10)
	}),
	...PLAYER_CLASSES.map((cls) =>
		def(
			`favoriteCard_${cls}`,
			() => m.framework_label_favorite_card_class({ cls: className(cls) }),
			['home', 'cardsHome'],
			'cardsHome',
			{ ...wide, defaultHidden: true, variantClass: cls, config: topCount(10) }
		)
	),
	def('cardHistory', m.framework_label_card_history, ['cardsHome', 'cardsCore'], 'cardsCore', wide),
	def(
		'cardHistory2026',
		m.framework_label_card_history_2026,
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce',
		m.framework_label_card_history_once,
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce2026',
		m.framework_label_card_history_once_2026,
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'permanentCards',
		m.framework_label_permanent_cards,
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_permanent_cards_class
		}
	),
	def(
		'exceptionalCards',
		m.framework_label_exceptional_cards,
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_exceptional_cards_class
		}
	),
	def(
		'level5Cards',
		m.framework_label_level5_cards,
		[...CARD_PAGES, 'cardsLevels'],
		'cardsLevels',
		{
			...wide,
			classLabel: m.framework_label_level5_cards_class
		}
	),
	def('skillCards', m.framework_label_skill_cards, [...CARD_PAGES, 'cardsSkill'], 'cardsSkill', {
		...wide,
		classLabel: m.framework_label_skill_cards_class
	}),
	def(
		'researchedCards',
		m.framework_label_researched_cards,
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_researched_cards_class
		}
	),
	def(
		'customizableCards',
		m.framework_label_customizable_cards,
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_customizable_cards_class
		}
	),
	...THEME_CARDS.map((theme) =>
		def(
			`${theme}Cards`,
			() => m.framework_label_theme_cards({ theme }),
			[...CARD_PAGES, 'cardsKeywords'],
			'cardsKeywords',
			{
				...wide,
				classLabel: ({ cls }) => m.framework_label_theme_cards_class({ theme, cls })
			}
		)
	),
	// Specialist cards are all Neutral, so they default to the class page.
	def('specialistCards', m.framework_label_specialist_cards, CARD_PAGES, 'cardClassDetail', wide),
	def(
		'coreNeutralL0',
		m.framework_label_core_neutral_l0,
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'charismaRelic',
		m.framework_label_charisma_relic,
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'desperateCards',
		m.framework_label_desperate_cards,
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def('innateCards', m.framework_label_innate_cards, ['cardsHome', 'cardsSkill'], 'cardsSkill'),
	def(
		'coreNeutralSkillUpgrades',
		m.framework_label_core_neutral_skill_upgrades,
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'viciousBlowDeduction',
		m.framework_label_vicious_blow_deduction,
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'coreSetNeutralSkills',
		m.framework_label_core_set_neutral_skills,
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),

	def('cardStaples', m.framework_label_card_staples, CARD_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_card_staples_class,
		config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
	}),
	def(
		'cardTopAssets',
		m.framework_label_card_top_assets,
		['cardsAsset', 'cardsHome'],
		'cardsAsset',
		{
			...wide,
			variantType: 'asset',
			config: topCount(10)
		}
	),
	def(
		'cardTopEvents',
		m.framework_label_card_top_events,
		['cardsEvent', 'cardsHome'],
		'cardsEvent',
		{
			...wide,
			variantType: 'event',
			config: topCount(10)
		}
	),
	def(
		'cardTopSkills',
		m.framework_label_card_top_skills,
		['cardsSkill', 'cardsHome'],
		'cardsSkill',
		{
			...wide,
			variantType: 'skill',
			config: topCount(10)
		}
	),
	def('cardLoadout', m.framework_label_card_loadout, [...CARD_PAGES, 'cardsAsset'], 'cardsHome', {
		...wide,
		classLabel: m.framework_label_card_loadout_class
	}),
	def('cardTraits', m.framework_label_card_traits, CARD_PAGES, 'cardsHome', {
		classLabel: m.framework_label_card_traits_class
	}),
	def('cardTraitsAsset', m.framework_label_card_traits_asset, ['cardsAsset'], 'cardsAsset', {
		variantType: 'asset'
	}),
	def('cardTraitsEvent', m.framework_label_card_traits_event, ['cardsEvent'], 'cardsEvent', {
		variantType: 'event'
	}),
	def('cardTraitsSkill', m.framework_label_card_traits_skill, ['cardsSkill'], 'cardsSkill', {
		variantType: 'skill'
	}),
	def(
		'cardPurchases',
		m.framework_label_card_purchases,
		[...CARD_PAGES, 'cardsLevels'],
		'cardsHome',
		{
			classLabel: m.framework_label_card_purchases_class,
			config: topCount(10)
		}
	),
	def('cardCuts', m.framework_label_card_cuts, CARD_PAGES, 'cardsHome', {
		classLabel: m.framework_label_card_cuts_class,
		config: topCount(10)
	}),
	def('cardPickRate', m.framework_label_card_pick_rate, CARD_PAGES, 'cardsHome', {
		classLabel: m.framework_label_card_pick_rate_class,
		config: topCount(10)
	}),
	def('xpSpending', m.framework_label_xp_spending, ['cardsHome', 'cardsLevels'], 'cardsLevels'),
	def('basicWeaknesses', m.framework_label_basic_weaknesses, ['cardsHome'], 'cardsHome', wide),
	def('campaignCards', m.framework_label_campaign_cards, ['cardsHome'], 'cardsHome', wide),
	def(
		'cardExiled',
		m.framework_label_card_exiled,
		['cardsHome', 'cardsKeywords'],
		'cardsKeywords',
		wide
	),
	def('cardProducts', m.framework_label_card_products, ['cardsHome'], 'cardsHome', wide),
	def(
		'cardClassUsers',
		m.framework_label_card_class_users,
		['cardClassDetail'],
		'cardClassDetail',
		{
			...wide,
			classLabel: m.framework_label_card_class_users_class
		}
	),
	def('deckIcons', m.framework_label_deck_icons, ['cardsSkill', 'cardsHome'], 'cardsSkill'),

	def('deckPlaystyle', m.framework_label_deck_playstyle, DECK_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_deck_playstyle_class
	}),
	def('deckShape', m.framework_label_deck_shape, DECK_PAGES, 'cardsHome', {
		classLabel: m.framework_label_deck_shape_class
	}),
	def('deckArchetypes', m.framework_label_deck_archetypes, DECK_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_deck_archetypes_class
	}),
	def('deckRecords', m.framework_label_deck_records, INVESTIGATOR_PAGES, 'investigatorsHome', {
		classLabel: m.framework_label_deck_records_class
	}),

	def(
		'investigatorCareer',
		m.framework_label_investigator_career,
		[...INVESTIGATOR_PAGES, 'home'],
		'investigatorsHome',
		{
			...wide,
			classLabel: m.framework_label_investigator_career_class
		}
	),
	def(
		'investigatorMains',
		m.framework_label_investigator_mains,
		[...INVESTIGATOR_PAGES, 'home'],
		'investigatorsHome',
		{
			...wide,
			classLabel: m.framework_label_investigator_mains_class,
			config: MAINS_COUNT
		}
	),
	// No Neutral variant: too few neutral investigators.
	...PLAYER_CLASSES.filter((cls) => cls !== 'neutral').map((cls) =>
		def(
			`investigatorMains_${cls}`,
			() => m.framework_label_investigator_mains_class({ cls: className(cls) }),
			['investigatorsHome', 'home'],
			'investigatorsHome',
			{ ...wide, defaultHidden: true, variantClass: cls, config: MAINS_COUNT }
		)
	),
	def(
		'classAffinity',
		m.framework_label_class_affinity,
		[...INVESTIGATOR_PAGES, 'cardClassDetail', 'home'],
		'investigatorsHome',
		{ ...wide, classLabel: m.framework_label_class_affinity_class }
	),
	def(
		'investigatorSkills',
		m.framework_label_investigator_skills,
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_skills_class
		}
	),
	def(
		'investigatorRoster',
		m.framework_label_investigator_roster,
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			...wide,
			classLabel: m.framework_label_investigator_roster_class
		}
	),
	def(
		'investigatorTable',
		m.framework_label_investigator_table,
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			...wide,
			classLabel: m.framework_label_investigator_table_class
		}
	),
	def(
		'investigatorYears',
		m.framework_label_investigator_years,
		['investigatorsHome'],
		'investigatorsHome',
		wide
	),
	def(
		'investigatorFates',
		m.framework_label_investigator_fates,
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_fates_class
		}
	),
	def(
		'investigatorPartners',
		m.framework_label_investigator_partners,
		['investigatorsHome', 'investigatorDetail'],
		'investigatorsHome'
	),
	def(
		'investigatorVersions',
		m.framework_label_investigator_versions,
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_versions_class
		}
	),
	def(
		'investigatorHeader',
		m.framework_label_investigator_header,
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorDecks',
		m.framework_label_investigator_decks,
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorSpecialties',
		m.framework_label_investigator_specialties,
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorFavoriteCards',
		m.framework_label_investigator_favorite_cards,
		['investigatorDetail'],
		'investigatorDetail'
	),
	def(
		'investigatorPurchases',
		m.framework_label_investigator_purchases,
		['investigatorDetail'],
		'investigatorDetail'
	),
	def(
		'investigatorWeaknesses',
		m.framework_label_investigator_weaknesses,
		['investigatorDetail'],
		'investigatorDetail',
		wide
	)
];
