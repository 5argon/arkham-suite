/** Widgets that are not tied to one campaign, grouped by the page they belong to. A page's picker
 *  lists them in this order. */
import * as m from '$lib/paraglide/messages.js';
import { PLAYER_CLASSES } from '$lib/campaign/decks/card-identity';
import type { Needs, PaneId } from '../profile-settings';
import { DECK_PANES, type WidgetConfigOption, type WidgetDef } from '../widget-def';

const className = (cls: string) => m.shared_class({ class: cls });

/** A widget of the Player Cards and Investigators pages reads decks, which Log-only mode hides. */
const def = (
	id: string,
	label: () => string,
	needs: Needs,
	panes: PaneId[],
	primaryPane: PaneId,
	rest: Partial<WidgetDef> = {}
): WidgetDef => ({
	id,
	label,
	needs,
	panes,
	primaryPane,
	...((DECK_PANES as readonly PaneId[]).includes(primaryPane) ? { nonLog: 'full' as const } : {}),
	...rest
});

const CARD_PAGES: PaneId[] = ['cardsHome', 'cardClassDetail'];
const INVESTIGATOR_PAGES: PaneId[] = ['investigatorsHome', 'investigatorClassDetail'];
const wide = { fullWidth: true };

/** A most-used ranking of a card type's page, in columns. */
const ranking = (id: string, label: () => string, page: PaneId): WidgetDef =>
	def(id, label, 'playerCards', [page, 'cardsHome'], page, {
		...wide,
		config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
	});

/** A usage grid of a card type's page. */
const usage = (id: string, label: () => string, page: PaneId): WidgetDef =>
	def(id, label, 'playerCards', [page], page, wide);

/** Sixes fill the two, three and six columns the cards lay out in. */
const MAINS_COUNT: WidgetConfigOption[] = [{ kind: 'count', fallback: 6, choices: [6, 12, 18] }];

export const SHARED_WIDGETS: WidgetDef[] = [
	def('overview', m.framework_label_overview, 'campaigns', ['campaignDetail'], 'campaignDetail'),
	def(
		'resolutionCoverage',
		m.framework_label_resolution_coverage,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		{
			nonLog: 'full'
		}
	),
	def(
		'campaignsPlayed',
		m.profile_campaigns_played_title,
		'campaigns',
		['campaignsHome', 'home'],
		'campaignsHome'
	),
	def(
		'campaignOverview',
		m.framework_label_campaign_overview,
		'campaigns',
		['home', 'campaignsHome'],
		'home',
		wide
	),
	def(
		'clearGrid',
		m.framework_label_clear_grid,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'clearGridChapterOne',
		m.framework_label_clear_grid_chapter_one,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'clearGridChapterTwo',
		m.framework_label_clear_grid_chapter_two,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'soloClearGrid',
		m.framework_label_solo_clear_grid,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def(
		'trueSoloClearGrid',
		m.framework_label_true_solo_clear_grid,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def('calendar', m.framework_label_calendar, 'campaigns', ['home', 'campaignsHome'], 'home'),
	def(
		'traumaTally',
		m.framework_label_trauma_tally,
		'campaigns',
		['home', 'campaignsHome'],
		'campaignsHome',
		{
			...wide,
			defaultHidden: true
		}
	),
	def('winLossRecord', m.framework_label_win_loss, 'campaigns', ['campaignsHome'], 'campaignsHome'),
	def(
		'achievements',
		m.framework_label_achievements,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		wide
	),
	def(
		'allAchievements',
		m.framework_label_all_achievements,
		'campaigns',
		['campaignsHome'],
		'campaignsHome',
		wide
	),
	def(
		'scenarioXp',
		m.framework_label_scenario_xp,
		'campaigns',
		['campaignDetail'],
		'campaignDetail',
		{
			nonLog: 'full'
		}
	),
	def(
		'specialInteractions',
		m.framework_label_special_interactions,
		'campaigns',
		['campaignDetail'],
		'campaignDetail'
	),
	def('standaloneUsage', m.framework_label_standalone_usage, 'campaigns', ['home'], 'home', {
		defaultHidden: true
	}),
	def(
		'rewardsUnlocked',
		m.framework_label_rewards_unlocked,
		'campaigns',
		['home', 'campaignsHome'],
		'home'
	),
	def(
		'standaloneOverview',
		m.framework_label_standalone_overview,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneReward',
		m.framework_label_standalone_reward,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneEndings',
		m.framework_label_standalone_endings,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneCards',
		m.framework_label_standalone_cards,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'challengeAdvanced',
		m.framework_label_challenge_advanced,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'challengeScore',
		m.framework_label_challenge_score,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standaloneSources',
		m.framework_label_standalone_sources,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail'
	),
	def(
		'standalonePlays',
		m.framework_label_standalone_plays,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail',
		{
			nonLog: 'partial'
		}
	),
	def(
		'standaloneDeckXp',
		m.framework_label_standalone_deck_xp,
		'campaigns',
		['standaloneDetail'],
		'standaloneDetail',
		{
			nonLog: 'full'
		}
	),

	def('cardInsights', m.framework_label_card_insights, 'playerCards', CARD_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_card_insights_class
	}),
	def(
		'playerCardUsage',
		m.framework_label_player_card_usage,
		'playerCards',
		['home', ...CARD_PAGES],
		'cardsHome',
		{ ...wide, classLabel: m.framework_label_player_card_usage_class }
	),
	def(
		'cardHistory',
		m.framework_label_card_history,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistory2026',
		m.framework_label_card_history_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce',
		m.framework_label_card_history_once,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'cardHistoryOnce2026',
		m.framework_label_card_history_once_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'permanentCards',
		m.framework_label_permanent_cards,
		'playerCards',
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
		'playerCards',
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_exceptional_cards_class
		}
	),
	...[
		[1, m.framework_label_level1_cards, m.framework_label_level1_cards_class] as const,
		[2, m.framework_label_level2_cards, m.framework_label_level2_cards_class] as const,
		[3, m.framework_label_level3_cards, m.framework_label_level3_cards_class] as const,
		[4, m.framework_label_level4_cards, m.framework_label_level4_cards_class] as const,
		[5, m.framework_label_level5_cards, m.framework_label_level5_cards_class] as const
	].map(([level, label, classLabel]) =>
		def(`level${level}Cards`, label, 'playerCards', [...CARD_PAGES, 'cardsLevels'], 'cardsLevels', {
			...wide,
			classLabel
		})
	),
	def(
		'skillCards',
		m.framework_label_skill_cards,
		'playerCards',
		[...CARD_PAGES, 'cardsSkill'],
		'cardsSkill',
		{
			...wide,
			classLabel: m.framework_label_skill_cards_class
		}
	),
	def(
		'researchedCards',
		m.framework_label_researched_cards,
		'playerCards',
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_researched_cards_class
		}
	),
	def(
		'exileCards',
		m.framework_label_exile_cards,
		'playerCards',
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_exile_cards_class
		}
	),
	def(
		'customizableCards',
		m.framework_label_customizable_cards,
		'playerCards',
		[...CARD_PAGES, 'cardsKeywords'],
		'cardsKeywords',
		{
			...wide,
			classLabel: m.framework_label_customizable_cards_class
		}
	),
	// Specialist cards are all Neutral, so they default to the class page.
	def(
		'specialistCards',
		m.framework_label_specialist_cards,
		'playerCards',
		CARD_PAGES,
		'cardClassDetail',
		wide
	),
	def(
		'coreNeutralL0',
		m.framework_label_core_neutral_l0,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'charismaRelic',
		m.framework_label_charisma_relic,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'desperateCards',
		m.framework_label_desperate_cards,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'innateCards',
		m.framework_label_innate_cards,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'coreNeutralSkillUpgrades',
		m.framework_label_core_neutral_skill_upgrades,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),
	def(
		'coreAlliesL0',
		m.framework_label_core_allies_l0,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'coreTalents',
		m.framework_label_core_talents,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'coreTalents2026',
		m.framework_label_core_talents_2026,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore',
		wide
	),
	def(
		'magnifyingGlass',
		m.framework_label_magnifying_glass,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'milanDorothy',
		m.framework_label_milan_dorothy,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'rogueStaples',
		m.framework_label_rogue_staples,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'shrivellingCosmicFlame',
		m.framework_label_shrivelling_cosmic_flame,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'wardArcaneInitiate',
		m.framework_label_ward_arcane_initiate,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'survivorStaples',
		m.framework_label_survivor_staples,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		wide
	),
	def(
		'viciousBlowDeduction',
		m.framework_label_vicious_blow_deduction,
		'playerCards',
		['cardsHome', 'cardsCore'],
		'cardsCore'
	),
	def(
		'coreSetNeutralSkills',
		m.framework_label_core_set_neutral_skills,
		'playerCards',
		['cardsHome', 'cardsSkill'],
		'cardsSkill'
	),

	def('cardStaples', m.framework_label_card_staples, 'playerCards', CARD_PAGES, 'cardsHome', {
		...wide,
		classLabel: m.framework_label_card_staples_class,
		config: [{ kind: 'count', fallback: 5, choices: [5, 10] }]
	}),
	ranking('assetsByClass', m.framework_label_assets_by_class, 'cardsAsset'),
	ranking('alliesByClass', m.framework_label_allies_by_class, 'cardsAsset'),
	ranking('assetsByCost', m.framework_label_assets_by_cost, 'cardsAsset'),
	usage('weaponAssets', m.framework_label_weapon_assets, 'cardsAsset'),
	usage('firearmAssets', m.framework_label_firearm_assets, 'cardsAsset'),
	usage('meleeAssets', m.framework_label_melee_assets, 'cardsAsset'),
	usage('toolAssets', m.framework_label_tool_assets, 'cardsAsset'),
	usage('spellAssets', m.framework_label_spell_assets, 'cardsAsset'),
	usage('handAssets', m.framework_label_hand_assets, 'cardsAsset'),
	usage('twoHandedAssets', m.framework_label_two_handed_assets, 'cardsAsset'),
	usage('arcaneAssets', m.framework_label_arcane_assets, 'cardsAsset'),
	usage('allyAssets', m.framework_label_ally_assets, 'cardsAsset'),
	usage('accessoryAssets', m.framework_label_accessory_assets, 'cardsAsset'),
	usage('bodyAssets', m.framework_label_body_assets, 'cardsAsset'),
	ranking('eventsByClass', m.framework_label_events_by_class, 'cardsEvent'),
	ranking('eventsByCost', m.framework_label_events_by_cost, 'cardsEvent'),
	usage('tacticEvents', m.framework_label_tactic_events, 'cardsEvent'),
	usage('insightEvents', m.framework_label_insight_events, 'cardsEvent'),
	usage('trickEvents', m.framework_label_trick_events, 'cardsEvent'),
	usage('spiritEvents', m.framework_label_spirit_events, 'cardsEvent'),
	usage('fortuneEvents', m.framework_label_fortune_events, 'cardsEvent'),
	usage('boldFatedEvents', m.framework_label_bold_fated_events, 'cardsEvent'),
	usage('doubleEvents', m.framework_label_double_events, 'cardsEvent'),
	usage('fastEvents', m.framework_label_fast_events, 'cardsEvent'),
	usage('fightEvents', m.framework_label_fight_events, 'cardsEvent'),
	usage('evadeEvents', m.framework_label_evade_events, 'cardsEvent'),
	usage('investigateEvents', m.framework_label_investigate_events, 'cardsEvent'),
	usage('parleyEvents', m.framework_label_parley_events, 'cardsEvent'),
	ranking('skillsByClass', m.framework_label_skills_by_class, 'cardsSkill'),
	usage('practicedSkills', m.framework_label_practiced_skills, 'cardsSkill'),
	usage('innateSkills', m.framework_label_innate_skills, 'cardsSkill'),
	usage('developedSkills', m.framework_label_developed_skills, 'cardsSkill'),
	usage('fortuneSkills', m.framework_label_fortune_skills, 'cardsSkill'),
	usage('gambitSkills', m.framework_label_gambit_skills, 'cardsSkill'),
	usage('expertSkills', m.framework_label_expert_skills, 'cardsSkill'),
	usage('desperateSkills', m.framework_label_desperate_skills, 'cardsSkill'),
	def(
		'cardSlots',
		m.framework_label_card_slots,
		'playerCards',
		[...CARD_PAGES, 'cardsAsset'],
		'cardsHome',
		{
			...wide,
			classLabel: m.framework_label_card_slots_class
		}
	),
	def(
		'xpSpending',
		m.framework_label_xp_spending,
		'playerCards',
		['cardsHome', 'cardsLevels'],
		'cardsLevels'
	),
	def(
		'basicWeaknesses',
		m.framework_label_basic_weaknesses,
		'playerCards',
		['cardsHome'],
		'cardsHome',
		wide
	),
	def(
		'cardClassUsers',
		m.framework_label_card_class_users,
		'playerCards',
		['cardClassDetail'],
		'cardClassDetail',
		{
			...wide,
			classLabel: m.framework_label_card_class_users_class
		}
	),
	def(
		'deckIcons',
		m.framework_label_deck_icons,
		'playerCards',
		['cardsSkill', 'cardsHome'],
		'cardsSkill'
	),

	def(
		'deckRecords',
		m.framework_label_deck_records,
		'playerCards',
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_deck_records_class
		}
	),

	def(
		'investigatorCareer',
		m.framework_label_investigator_career,
		'playerCards',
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
		'playerCards',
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
			'playerCards',
			['investigatorsHome', 'home'],
			'investigatorsHome',
			{ ...wide, defaultHidden: true, variantClass: cls, config: MAINS_COUNT }
		)
	),
	def(
		'classAffinity',
		m.framework_label_class_affinity,
		'playerCards',
		[...INVESTIGATOR_PAGES, 'cardClassDetail', 'home'],
		'investigatorsHome',
		{ ...wide, classLabel: m.framework_label_class_affinity_class }
	),
	def(
		'investigatorSkills',
		m.framework_label_investigator_skills,
		'playerCards',
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_skills_class
		}
	),
	def(
		'investigatorUsage',
		m.framework_label_investigator_usage,
		'playerCards',
		['home', ...INVESTIGATOR_PAGES],
		'investigatorsHome',
		{
			...wide,
			classLabel: m.framework_label_investigator_usage_class
		}
	),
	def(
		'investigatorTable',
		m.framework_label_investigator_table,
		'playerCards',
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
		'playerCards',
		['investigatorsHome'],
		'investigatorsHome',
		wide
	),
	def(
		'investigatorFates',
		m.framework_label_investigator_fates,
		'both',
		INVESTIGATOR_PAGES,
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_fates_class
		}
	),
	def(
		'investigatorPartners',
		m.framework_label_investigator_partners,
		'both',
		['investigatorsHome', 'investigatorDetail'],
		'investigatorsHome'
	),
	def(
		'investigatorVersions',
		m.framework_label_investigator_versions,
		'playerCards',
		[...INVESTIGATOR_PAGES, 'investigatorDetail'],
		'investigatorsHome',
		{
			classLabel: m.framework_label_investigator_versions_class
		}
	),
	def(
		'investigatorHeader',
		m.framework_label_investigator_header,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorDecks',
		m.framework_label_investigator_decks,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	),
	def(
		'investigatorFavoriteCards',
		m.framework_label_investigator_favorite_cards,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail'
	),
	def(
		'investigatorPurchases',
		m.framework_label_investigator_purchases,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail'
	),
	def(
		'investigatorWeaknesses',
		m.framework_label_investigator_weaknesses,
		'playerCards',
		['investigatorDetail'],
		'investigatorDetail',
		wide
	)
];
