/**
 * The user's profile settings: global scope switches plus a row layout per profile page. A row is
 * one full-width slot or a left/right split; `fullWidth` widgets only fit full rows. Anything
 * unreadable resets the layouts to the defaults while keeping the global switches.
 */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { Product } from '@5argon/arkham-kohaku';
import {
	WIDGET_BY_ID,
	campaignDetailWidgetIds,
	isFullWidth,
	isSharedWidget,
	isStandaloneKey,
	standaloneDetailWidgetIds
} from './profile-widgets';
import { ILLUSTRATORS } from '$lib/campaign/utils/illustrators';
import { full, split } from './widget-def';
import type { Difficulty } from '$lib/database/document';

import type { TabooVersions } from '$lib/campaign/utils/card-forms';

const PRODUCT_VALUES = new Set<string>(Object.values(Product));

export type { Difficulty };
export const ALL_DIFFICULTIES: readonly Difficulty[] = ['easy', 'standard', 'hard', 'expert'];

/** Shares of a set of cards that earn stars beside them: one, two and three. At 100 the share turns
 *  yellow as well. */
export type CoverageAward = 75 | 90 | 100;
export const COVERAGE_AWARDS: readonly CoverageAward[] = [75, 90, 100];

/** How a coverage award shows: its stars, the tone of its gauge, the tone of the border around it, and
 *  a full figure in yellow at 100%. */
export interface CoverageIndicators {
	stars: boolean;
	bar: boolean;
	border: boolean;
	text: boolean;
}
export const DEFAULT_COVERAGE_INDICATORS: CoverageIndicators = {
	stars: true,
	bar: false,
	border: false,
	text: false
};

/** The indicators stored, each missing one at its default. */
export function readCoverageIndicators(stored: unknown): CoverageIndicators {
	const s = (stored && typeof stored === 'object' ? stored : {}) as Partial<CoverageIndicators>;
	return {
		stars: s.stars !== false,
		bar: s.bar === true,
		border: s.border === true,
		text: s.text === true
	};
}

/** How much of each play date a profile keeps: all of it, its month and year, its year, or none of
 *  it, keeping only the order of the plays. */
export type DateDetail = 'day' | 'month' | 'year' | 'none';
export const DATE_DETAILS: readonly DateDetail[] = ['day', 'month', 'year', 'none'];

export const TABOO_VERSIONS: readonly TabooVersions[] = ['regular', 'taboo', 'both'];

export type CampaignGroup = 'chapterOne' | 'chapterOneReturnTo' | 'chapterTwo';

/** What a widget or page is read from, for the settings that hide it: `campaigns` (campaign
 *  records), `standalones` (Standalone Mode plays, hidden with the campaigns or on their own),
 *  `standaloneMode` (Standalone Mode plays counted apart from side stories, only when asked for),
 *  `playerCards` (the cards in decks), `investigators` (the investigators of decks), or
 *  `campaignsAndPlayerCards` / `campaignsAndInvestigators`, hidden when either is. A page can also
 *  need `any`, hidden only when all three Main Profile Sections are. */
export type Needs =
	| 'campaigns'
	| 'standalones'
	| 'standaloneMode'
	| 'playerCards'
	| 'investigators'
	| 'campaignsAndPlayerCards'
	| 'campaignsAndInvestigators';
export type PageNeeds = Needs | 'any';

/** The settings {@link shows} reads. */
export type ShownSections = Pick<
	ProfileSettings,
	| 'showCampaigns'
	| 'showPlayerCards'
	| 'showInvestigators'
	| 'showStandalones'
	| 'separateStandaloneMode'
>;

/** Whether the profile's settings show what a widget or page needs. */
export function shows(needs: PageNeeds, settings: ShownSections): boolean {
	const campaigns = settings.showCampaigns;
	const playerCards = settings.showPlayerCards;
	const investigators = settings.showInvestigators;
	switch (needs) {
		case 'campaigns':
			return campaigns;
		case 'standalones':
			return campaigns && settings.showStandalones;
		case 'standaloneMode':
			return campaigns && settings.showStandalones && settings.separateStandaloneMode;
		case 'playerCards':
			return playerCards;
		case 'investigators':
			return investigators;
		case 'campaignsAndPlayerCards':
			return campaigns && playerCards;
		case 'campaignsAndInvestigators':
			return campaigns && investigators;
		case 'any':
			return campaigns || playerCards || investigators;
	}
}
export const ALL_CAMPAIGN_GROUPS: readonly CampaignGroup[] = [
	'chapterOne',
	'chapterOneReturnTo',
	'chapterTwo'
];

export type PaneId =
	| 'home'
	| 'campaignsHome'
	| 'campaignDetail'
	| 'standalonesHome'
	| 'standaloneDetail'
	/** A Major League Arkham season's page. */
	| 'majorLeagueArkhamSeason'
	| 'cardsHome'
	| 'cardClassDetail'
	| 'cardsCore'
	| 'cardsAsset'
	| 'cardsEvent'
	| 'cardsSkill'
	| 'cardsKeywords'
	| 'cardsTraits'
	| 'cardsLevels'
	| 'cardsFunction'
	| 'cardsExtra'
	| 'cardsIllustrator'
	| 'cardsMultiClass'
	/** One player card's page. */
	| 'cardDetail'
	| 'investigatorsHome'
	/** The class pages and the by-stat pages. */
	| 'investigatorClassDetail'
	| 'investigatorDetail';

/** Panes with one stored layout. Each campaign's and standalone's detail page has its own instead,
 *  and a Major League Arkham season's page always shows its season's own layout. */
export type SharedPaneId = Exclude<
	PaneId,
	'campaignDetail' | 'standaloneDetail' | 'majorLeagueArkhamSeason'
>;
export const SHARED_PANES: readonly SharedPaneId[] = [
	'home',
	'campaignsHome',
	'standalonesHome',
	'cardsHome',
	'cardClassDetail',
	'cardsCore',
	'cardsAsset',
	'cardsEvent',
	'cardsSkill',
	'cardsKeywords',
	'cardsTraits',
	'cardsLevels',
	'cardsFunction',
	'cardsExtra',
	'cardsIllustrator',
	'cardsMultiClass',
	'cardDetail',
	'investigatorsHome',
	'investigatorClassDetail',
	'investigatorDetail'
];

export interface WidgetSlot {
	id: string;
	/** Widget-specific options (item count, hide toggles, …). */
	config?: Record<string, unknown>;
}

export type SplitSide = 'left' | 'right';

/** A null slot is an empty placeholder in the editor. */
export type ProfileRow =
	| { kind: 'full'; slot: WidgetSlot | null }
	| { kind: 'split'; left: WidgetSlot | null; right: WidgetSlot | null };

/** The widgets' own checkboxes that start ticked on every page. */
export type UsageGroupBy = 'class' | 'product';
export const USAGE_GROUP_BY: readonly UsageGroupBy[] = ['class', 'product'];

export interface ProfileCheckboxes {
	/** "Lv. 0 / Lv. 1~5". */
	splitLevels: boolean;
	/** Counting parallel investigators apart. */
	parallelApart: boolean;
	/** How the player card widgets of small tiles (Player Card Usage) group their cards to start. */
	cardsGroupBy: UsageGroupBy;
	/** How the investigator widgets group their investigators to start. */
	investigatorsGroupBy: UsageGroupBy;
	/** "Lv. 0 / Lv. 1~5" on the player card showcase widgets, the closer view of fewer cards (Tome Asset
	 *  Usage). */
	showcaseSplitLevels: boolean;
	/** How the player card showcase widgets group their cards to start. */
	showcaseGroupBy: UsageGroupBy;
}

/** How a campaign not picking the Ultimatum of Orthodoxy (play with the taboo list) may still count
 *  it: when every deck was built with a taboo list, always, or only when picked. */
export type OrthodoxyMode = 'auto' | 'always' | 'explicit';
export const ORTHODOXY_MODES: readonly OrthodoxyMode[] = ['auto', 'always', 'explicit'];

export interface ProfileSettings {
	version: 1;
	/** The products unticked in Tracked Products; every other product counts once it is out, so a new
	 *  release starts tracked. Read it through `trackedProductList`. */
	untrackedProducts: Product[];
	/** Difficulties whose plays count; `[]` = every difficulty. */
	trackedDifficulties: Difficulty[];
	/** The player counts (1–4 investigators) the subject plays at: a scenario split by player count
	 *  shows only these rows. */
	playerCounts: number[];
	/** Show the Standalones section: its pages and every standalone widget. Off, the plays still
	 *  unlock their reward cards. */
	showStandalones: boolean;
	/** Count Standalone Mode plays apart from side-stories played inside campaigns: every standalone
	 *  widget gets a switch to count them alone, and the Standalones page their decks' usage. */
	separateStandaloneMode: boolean;
	/** Challenge scenarios (Chapter 1's and Chapter 2's) count among the standalones, whichever
	 *  products are tracked. */
	trackChallenges: boolean;
	/** Major League Arkham rounds played at home get a page per season among the Standalones. */
	showMajorLeagueArkham: boolean;
	/** Those pages set each round's scores beside the league teams' published ones. */
	showMajorLeagueArkhamTeams: boolean;
	/** A player's profile has a solo play view beside it: the same pages counting only their solo plays
	 *  (true solo and multi-handed solo). */
	separateSolo: boolean;
	/** With `separateSolo`: solo plays count only in the solo play view, not in any other profile. */
	excludeSoloFromMain: boolean;
	/** With `separateSolo`: the solo play view's widgets that can count true solo plays alone get a switch
	 *  to do so. */
	separateTrueSolo: boolean;
	/** Show the official achievements: the Achievements widgets and every achievement listed inside
	 *  other widgets. Off, no achievement is compiled into the profile. */
	showAchievements: boolean;
	/** Hide unearned achievements that need an untracked difficulty. */
	hideUntrackedDifficultyAchievements: boolean;
	/** Count the "Line in the Sand" achievements (win with three Ultimatums). Off, they are left out
	 *  everywhere, as if the campaigns had none. */
	trackLineInTheSand: boolean;
	/** Count the "… Expertise" achievements (win on Expert), even with Expert tracked. Off, they are
	 *  left out everywhere, as if the campaigns had none. */
	trackExpertise: boolean;
	/** Count the Ultimatum of Orthodoxy (play with the taboo list) for a campaign that recorded its
	 *  Ultimatums without it, when no deck ever had a card the latest taboo list changes. */
	orthodoxyWithoutTabooCards: boolean;
	/** Otherwise, when such a campaign counts it: every deck built with a taboo list (`auto`), always,
	 *  or only when picked (`explicit`). */
	orthodoxyMode: OrthodoxyMode;
	/** Show the Epic Campaign Mode widgets, built from the Epic Campaigns archived. Archiving one
	 *  doesn't ask for it. */
	epicCampaignMode: boolean;
	/** Show the Ultimatums the campaigns were played with, on the Campaigns page. */
	showUltimatums: boolean;
	/** Show the Boons the campaigns were played with, on the Campaigns page. */
	showBoons: boolean;
	/** Show each campaign's Refractions: a widget of them on its page, and a scenario's own in its
	 *  widget. Only with Ultimatums or Boons shown. */
	showRefractions: boolean;
	/** In a scenario's widget, show the resolutions reached under each of its Ultimatum Refractions.
	 *  Only with Refractions shown. On to start. */
	showUltimatumRefractionResolutions: boolean;
	/** The same under each Boon Refraction. Off to start. */
	showBoonRefractionResolutions: boolean;
	/** In each campaign's Refractions widget, show the endings reached under each Ultimatum
	 *  Refraction. Only with Refractions shown. On to start. */
	showUltimatumRefractionOutcomes: boolean;
	/** The same under each Boon Refraction. Off to start. */
	showBoonRefractionOutcomes: boolean;
	/** Show the trauma, death and insanity recorded on campaign decks, on the Investigators pages. */
	showTrauma: boolean;
	/** Let each campaign on the Calendar open on its official campaign log sheet. Off, the sheets
	 *  are not compiled into the profile at all. */
	showLogSheets: boolean;
	/** On the campaign log sheet, paste a sepia photo of each killed or insane investigator in place of
	 *  writing their name. */
	killedAndInsanePhotos: boolean;
	/** Show Succeed and Failed: which of a scenario's resolutions campaign-data counts as a success or
	 *  a failure. */
	showScenarioOutcomes: boolean;
	/** Show the resolution coverage: each scenario's resolutions, lit when reached, in its widget and
	 *  version tables, and the Resolution Coverage widget. A finale's endings and a standalone's result
	 *  keep theirs, and the ones under a Refraction have their own settings. */
	showScenarioResolutions: boolean;
	/** Show which ending of a campaign is a win, a loss or special: the ending faces and every count
	 *  of wins and clears. Off, endings are numbered in book order instead. */
	showCampaignOutcomes: boolean;
	/** Show which wins campaign-data counts as a campaign's best, with a face and a ring of their own.
	 *  Off, each is a win like any other. */
	showBestEndings: boolean;
	/** The shared pages' layouts, by page. */
	pageLayouts: Record<SharedPaneId, ProfileRow[]>;
	/** Campaign detail layouts by campaign slug; a missing slug uses its default layout. */
	campaignLayouts: Record<string, ProfileRow[]>;
	/** Standalone detail layouts by page key (`side.the_eternal_slumber`); a missing key uses its default layout. */
	standaloneLayouts: Record<string, ProfileRow[]>;
	/** Hide everything that needs data beyond the campaign log. */
	logOnly: boolean;
	/** Log-only mode for one campaign, by slug. */
	campaignLogOnly: Record<string, boolean>;
	/** Show the campaigns: the Campaigns and Standalones pages, every widget read from campaign
	 *  records, and the records on the Player Cards and Investigators pages. */
	showCampaigns: boolean;
	/** Show the Player Cards pages and every widget read from the cards in decks, those on an
	 *  investigator's page included. */
	showPlayerCards: boolean;
	/** Show the Investigators pages and their widgets read from which investigators the decks are
	 *  for. Off with the player cards on, an investigator's cards show only on the card pages. */
	showInvestigators: boolean;
	/** Let a count be clicked to list the decks behind it. */
	showCountedDecks: boolean;
	/** Let a count on a campaign or standalone widget be clicked to list the campaigns behind it. */
	showCountedPlays: boolean;
	/** Which of the widgets' own checkboxes start ticked on every page. */
	checkboxes: ProfileCheckboxes;
	/** A Chapter 1 investigator's player card widgets count only Chapter 1 cards. */
	chapterOneCardsOnly: boolean;
	/** A Chapter 2 investigator's player card widgets count only Chapter 2 cards. */
	chapterTwoCardsOnly: boolean;
	/** A card of the latest taboo list counts as printed, as that list has it, or as both at the same
	 *  time. Counting the taboo version, the Extra page shows the cards that list forbids. Both to start. */
	tabooVersions: TabooVersions;
	/** Deck's Taboo Settings, strictly respected: each deck counts only for the version it holds, the
	 *  latest list's when the list it was built with changed the card the same way, else as printed; not
	 *  at all toward a version not counted. Off to start: every deck counts toward the versions counted. */
	respectDeckTaboo: boolean;
	/** The coverage awards given; `[]` gives none. */
	coverageAwards: CoverageAward[];
	/** How they show. */
	coverageIndicators: CoverageIndicators;
	/** Take the players' own campaign names out of the `.ahlifepro` file. */
	stripCampaignNames: boolean;
	/** Take their deck names out of it. */
	stripDeckNames: boolean;
	/** How much of the dates it keeps. */
	dateDetail: DateDetail;
	/** Strip those only in the compiled file: the private profiles keep them. Off, the private profiles
	 *  show what the file will. */
	stripOnlyOnCompile: boolean;
	/** Treat each Return-to box's plays as plays of its original campaign: one campaign everywhere,
	 *  with the Return-to box's extra scenarios and endings joined in, and no Return-to pages. */
	combineReturnTo: boolean;
	/** Show every page with its default layout. The stored layouts stay, for when it is off. */
	alwaysDefaultLayouts: boolean;
}

export function freshDefaultPanes(): Record<SharedPaneId, ProfileRow[]> {
	return {
		home: [
			full('campaignOverview'),
			full('investigatorUsage'),
			full('playerCardUsage'),
			full('standalonesOverview'),
			full('rewardsUnlocked')
		],
		campaignsHome: [
			full('campaignOverview'),
			full('clearGrid'),
			full('allAchievements'),
			full('ultimatumsBoons'),
			full('traumaTally'),
			full('calendar')
		],
		standalonesHome: [
			full('standalonesOverview'),
			full('standalonesOutcomesChapterOne'),
			full('standalonesOutcomesChapterTwo'),
			full('standalonesOutcomesChallengesChapterOne'),
			full('standalonesOutcomesChallengesChapterTwo'),
			full('standalonesCards'),
			full('standaloneModeInvestigatorUsage'),
			full('standaloneModePlayerCardUsage'),
			full('standaloneCalendar')
		],
		cardsHome: [
			full('cardInsights'),
			full('playerCardUsage'),
			full('cardStaples'),
			full('cardSlots'),
			full('xpSpending'),
			full('cardHistory'),
			full('cardHistory2026'),
			full('basicWeaknesses')
		],
		cardClassDetail: [
			full('cardInsights'),
			full('playerCardUsage'),
			full('cardStaples'),
			full('cardsByCost'),
			full('magnifyingGlass'),
			full('milanDorothy'),
			full('rogueStaples'),
			full('shrivellingCosmicFlame'),
			full('wardArcaneInitiate'),
			full('survivorStaples'),
			full('specialistCards'),
			full('classLevel0Cards'),
			full('classLevel1To2Cards'),
			full('classLevel3To5Cards')
		],
		cardsCore: [
			full('cardHistory'),
			full('cardHistory2026'),
			full('cardHistoryOnce'),
			full('cardHistoryOnce2026'),
			full('coreNeutralL0'),
			full('coreAlliesL0'),
			full('coreTalents'),
			full('coreTalents2026'),
			full('coreSetNeutralSkills'),
			full('coreNeutralSkillUpgrades'),
			full('viciousBlowDeduction'),
			full('charismaRelic')
		],
		cardsAsset: [
			full('assetsByClass'),
			full('alliesByClass'),
			full('assetsByCost'),
			full('cardSlots'),
			full('assetAttachmentCards'),
			full('weaponAssets'),
			full('firearmAssets'),
			full('meleeAssets'),
			full('toolAssets'),
			full('spellAssets'),
			full('spellActionAssets'),
			full('tomeAssets'),
			full('relicAssets'),
			full('creatureAssets'),
			full('armorAssets'),
			full('charmAssets'),
			full('clothingAssets'),
			full('conditionAssets'),
			full('connectionAssets'),
			full('criminalAssets'),
			full('dreamlandsAssets'),
			full('illicitAssets'),
			full('itemAssets'),
			full('miskatonicAssets'),
			full('occultAssets'),
			full('rangedAssets'),
			full('ritualAssets'),
			full('scienceAssets'),
			full('footwearAssets'),
			full('handAssets'),
			full('twoHandedAssets'),
			full('arcaneAssets'),
			full('accessoryAssets'),
			full('bodyAssets'),
			full('allyAssets'),
			full('patronAllies'),
			full('wayfarerAllies'),
			full('witchAllies'),
			full('summonAllies'),
			full('sorcererAllies'),
			full('passiveBoostAssets'),
			full('chargeAssets'),
			full('secretAssets'),
			full('ammoAssets'),
			full('supplyAssets'),
			full('talentAssets'),
			full('resourceTalents'),
			full('composureAssets'),
			full('dwlLevelThreePermanents'),
			full('tarotCards'),
			full('covenantCards'),
			full('multiClassTalents'),
			full('maskCards'),
			full('permanentCards')
		],
		cardsEvent: [
			full('eventsByClass'),
			full('fastEventsByClass'),
			full('eventsByCost'),
			full('tacticEvents'),
			full('insightEvents'),
			full('trickEvents'),
			full('spiritEvents'),
			full('dilemmaEvents'),
			full('boldFatedEvents'),
			full('doubleEvents'),
			full('paradoxEvents'),
			full('trapEvents'),
			full('upgradeEvents'),
			full('spellEvents'),
			full('spellActionEvents'),
			full('fortuneEvents'),
			full('gambitEvents'),
			full('illicitEvents'),
			full('ritualEvents'),
			full('scienceEvents'),
			full('dreamlandsEvents'),
			full('favorEvents'),
			full('serviceEvents'),
			full('fastEvents'),
			full('fightEvents'),
			full('evadeEvents'),
			full('investigateEvents'),
			full('parleyEvents')
		],
		cardsSkill: [
			full('skillsByClass'),
			full('skillCards'),
			full('practicedSkills'),
			full('innateSkills'),
			full('developedSkills'),
			full('fortuneSkills'),
			full('gambitSkills'),
			full('expertSkills'),
			full('spellSkills'),
			full('clueSkills'),
			full('damageSkills'),
			full('coreSetNeutralSkills'),
			full('coreNeutralSkillUpgrades'),
			full('desperateCards'),
			full('ptcLevelZeroClassSkills'),
			full('innateCards'),
			full('tdeBasicActionSkills'),
			full('eoteLevelOneSkills')
		],
		cardsKeywords: [
			full('permanentCards'),
			full('exceptionalCards'),
			full('researchedCards'),
			full('exileCards'),
			full('myriadCards'),
			full('bondedSearchingCards'),
			full('customizableCards'),
			full('forbiddenCards')
		],
		cardsTraits: [
			full('spellTraitCards'),
			full('fortuneCards'),
			full('gambitCards'),
			full('illicitTraitCards'),
			full('ritualTraitCards'),
			full('scienceTraitCards'),
			full('dreamlandsTraitCards'),
			full('auguryTraitCards'),
			full('blessedTraitCards'),
			full('boldTraitCards'),
			full('cursedTraitCards'),
			full('fatedTraitCards'),
			full('improvisedCards'),
			full('pactTraitCards'),
			full('policeTraitCards'),
			full('researchTraitCards'),
			full('supplyTraitCards'),
			full('synergyCards')
		],
		cardsLevels: [
			full('xpSpending'),
			full('level1Cards'),
			full('level2Cards'),
			full('level3Cards'),
			full('level4Cards'),
			full('level5Cards')
		],
		cardsFunction: [
			full('xpCards'),
			full('healingCards'),
			full('economyCards'),
			full('resourceGainCards'),
			full('discountCards'),
			full('blessCurseCards'),
			full('doomPlayCards'),
			full('agendaDoomCards'),
			full('phaseCards'),
			full('extraActionCards'),
			full('actionCountPayoffCards'),
			full('drawTriggerCards'),
			full('treacheryHandlingCards'),
			full('mobilityCards'),
			full('tankCards'),
			full('thornsCards'),
			full('hurtPayoffCards'),
			full('damageCards'),
			full('chargeSupportCards'),
			full('secretSupportCards'),
			full('ammoSupportCards'),
			full('supplySupportCards'),
			full('evidenceCards'),
			full('firearmSupportCards'),
			full('assetSupportCards'),
			full('eventSupportCards'),
			full('skillSupportCards'),
			full('bigHandCards'),
			full('handDiscardCards'),
			full('parleyCards'),
			full('sealCards'),
			full('tokenCancelCards'),
			full('tokenRevealCards'),
			full('effectCancelCards'),
			full('deckSearchCards'),
			full('deckDrawCards'),
			full('encounterDeckLookCards'),
			full('difficultyReductionCards'),
			full('succeedByCards'),
			full('precisionCards'),
			full('evadePayoffCards'),
			full('failBenefitCards')
		],
		cardsExtra: [
			full('tabooCheaperCards'),
			full('tabooCostlierCards'),
			full('deadlyWeaknesses'),
			full('blessedCursedCards'),
			full('asIfCards'),
			full('enemyLocationControlCards'),
			full('enemyAttachmentCards'),
			full('locationAttachmentCards'),
			full('eliminateSelfCards'),
			full('lastingEffectCards'),
			full('delayedEffectCards'),
			full('itemEvents'),
			full('spiritAssetSkillCards'),
			full('trickAssetSkillCards'),
			full('favorAssetSkillCards'),
			full('revisedCoreUpgrades'),
			full('specialistCards')
		],
		cardsIllustrator: ILLUSTRATORS.map((i) => full(i.id)),
		cardsMultiClass: [
			full('multiClassCards'),
			full('circleUndoneMultiClass'),
			full('multiClassAccess')
		],
		cardDetail: [
			full('cardInvestigators'),
			full('cardPlayers'),
			full('cardDecks'),
			full('cardDifficulty'),
			full('cardRemoval'),
			full('cardPurchase')
		],
		investigatorsHome: [
			full('investigatorCareer'),
			full('investigatorUsage'),
			split('investigatorDeathInsanity', 'investigatorTrauma')
		],
		investigatorClassDetail: [
			full('investigatorCareer'),
			full('investigatorUsage'),
			split('investigatorDeathInsanity', 'investigatorTrauma')
		],
		investigatorDetail: [
			full('investigatorHeader'),
			full('investigatorVersions'),
			full('investigatorDecks'),
			split('investigatorDeathInsanity', 'investigatorTrauma'),
			full('investigatorEpicCampaignMode'),
			full('playerCardUsage'),
			full('investigatorFavoriteCards'),
			full('investigatorUpgradedCards'),
			full('investigatorSpecialists')
		]
	};
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
	version: 1,
	untrackedProducts: [],
	trackedDifficulties: ['standard', 'hard'],
	playerCounts: [1, 2, 3, 4],
	showStandalones: true,
	separateStandaloneMode: false,
	trackChallenges: true,
	showMajorLeagueArkham: false,
	showMajorLeagueArkhamTeams: true,
	separateSolo: false,
	excludeSoloFromMain: false,
	separateTrueSolo: false,
	showAchievements: true,
	trackLineInTheSand: true,
	trackExpertise: true,
	orthodoxyWithoutTabooCards: true,
	orthodoxyMode: 'auto',
	epicCampaignMode: true,
	showUltimatums: true,
	showBoons: true,
	showRefractions: true,
	showUltimatumRefractionResolutions: true,
	showBoonRefractionResolutions: false,
	showUltimatumRefractionOutcomes: true,
	showBoonRefractionOutcomes: false,
	hideUntrackedDifficultyAchievements: true,
	showTrauma: true,
	showLogSheets: true,
	killedAndInsanePhotos: false,
	showScenarioOutcomes: true,
	showScenarioResolutions: true,
	showCampaignOutcomes: true,
	showBestEndings: true,
	pageLayouts: freshDefaultPanes(),
	campaignLayouts: {},
	standaloneLayouts: {},
	logOnly: false,
	campaignLogOnly: {},
	showCampaigns: true,
	showPlayerCards: true,
	showInvestigators: true,
	showCountedDecks: true,
	showCountedPlays: true,
	checkboxes: {
		splitLevels: false,
		parallelApart: false,
		cardsGroupBy: 'product',
		investigatorsGroupBy: 'product',
		showcaseSplitLevels: false,
		showcaseGroupBy: 'class'
	},
	chapterOneCardsOnly: true,
	chapterTwoCardsOnly: true,
	tabooVersions: 'both',
	respectDeckTaboo: false,
	coverageAwards: [...COVERAGE_AWARDS],
	coverageIndicators: { ...DEFAULT_COVERAGE_INDICATORS },
	stripCampaignNames: false,
	stripDeckNames: false,
	dateDetail: 'day',
	stripOnlyOnCompile: false,
	combineReturnTo: true,
	alwaysDefaultLayouts: false
};

type Globals = Omit<
	ProfileSettings,
	'version' | 'pageLayouts' | 'campaignLayouts' | 'standaloneLayouts'
>;

function fresh(globals: Partial<Globals> = {}): ProfileSettings {
	return {
		...structuredClone(DEFAULT_PROFILE_SETTINGS),
		...globals,
		pageLayouts: freshDefaultPanes(),
		campaignLayouts: {},
		standaloneLayouts: {}
	};
}

function pickValid<T extends string | number>(
	raw: unknown,
	allowed: readonly T[],
	fallback: T[]
): T[] {
	return Array.isArray(raw) ? raw.filter((x): x is T => allowed.includes(x)) : [...fallback];
}

function normalizeProducts(raw: unknown): Product[] {
	if (!Array.isArray(raw)) return [];
	return raw.filter((x): x is Product => typeof x === 'string' && PRODUCT_VALUES.has(x));
}

function normalizeCampaignLogOnly(raw: unknown): Record<string, boolean> {
	const out: Record<string, boolean> = {};
	if (!raw || typeof raw !== 'object') return out;
	for (const [slug, on] of Object.entries(raw as Record<string, unknown>)) {
		if (on === true && getCampaignLog(slug)) out[slug] = true;
	}
	return out;
}

function normalizeSlot(
	raw: unknown,
	seen: Set<string>,
	allowFullWidth: boolean,
	allows: (id: string) => boolean
): WidgetSlot | null {
	if (!raw || typeof raw !== 'object') return null;
	const { id, config } = raw as WidgetSlot;
	if (typeof id !== 'string' || !allows(id) || seen.has(id)) return null;
	if (!allowFullWidth && isFullWidth(id)) return null;
	seen.add(id);
	return config ? { id, config } : { id };
}

function normalizeRows(raw: unknown, allows: (id: string) => boolean): ProfileRow[] {
	if (!Array.isArray(raw)) return [];
	const seen = new Set<string>();
	const out: ProfileRow[] = [];
	for (const r of raw) {
		if (!r || typeof r !== 'object') continue;
		if (r.kind === 'full') {
			const slot = normalizeSlot(r.slot, seen, true, allows);
			if (slot) out.push({ kind: 'full', slot });
		} else if (r.kind === 'split') {
			const left = normalizeSlot(r.left, seen, false, allows);
			const right = normalizeSlot(r.right, seen, false, allows);
			if (left || right) out.push({ kind: 'split', left, right });
		}
	}
	return out;
}

function normalizeCampaigns(raw: unknown): Record<string, ProfileRow[]> {
	const out: Record<string, ProfileRow[]> = {};
	if (!raw || typeof raw !== 'object') return out;
	for (const [slug, list] of Object.entries(raw as Record<string, unknown>)) {
		if (!getCampaignLog(slug)) continue;
		const allowed = new Set(campaignDetailWidgetIds(slug));
		const rows = normalizeRows(list, (id) => allowed.has(id));
		if (rows.length) out[slug] = rows;
	}
	return out;
}

function normalizeStandalones(raw: unknown): Record<string, ProfileRow[]> {
	const out: Record<string, ProfileRow[]> = {};
	if (!raw || typeof raw !== 'object') return out;
	for (const [key, list] of Object.entries(raw as Record<string, unknown>)) {
		if (!isStandaloneKey(key)) continue;
		const allowed = new Set(standaloneDetailWidgetIds(key));
		const rows = normalizeRows(list, (id) => allowed.has(id));
		if (rows.length) out[key] = rows;
	}
	return out;
}

/** The Ultimatum and Boon showcase, each switch only on while the one it needs is: Refractions need
 *  Ultimatums or Boons, the resolutions and endings under them need Refractions. */
function ultimatumBoonSettings(p: Partial<ProfileSettings>) {
	const showUltimatums = p.showUltimatums !== false;
	const showBoons = p.showBoons !== false;
	const showRefractions = p.showRefractions !== false && (showUltimatums || showBoons);
	return {
		showUltimatums,
		showBoons,
		showRefractions,
		showUltimatumRefractionResolutions:
			p.showUltimatumRefractionResolutions !== false && showRefractions,
		showBoonRefractionResolutions: p.showBoonRefractionResolutions === true && showRefractions,
		showUltimatumRefractionOutcomes: p.showUltimatumRefractionOutcomes !== false && showRefractions,
		showBoonRefractionOutcomes: p.showBoonRefractionOutcomes === true && showRefractions
	};
}

/** Parse and validate stored settings (a JSON string or an object). */
export function resolveProfileSettings(
	raw: string | null | undefined | ProfileSettings
): ProfileSettings {
	let parsed: unknown = raw;
	if (typeof raw === 'string') {
		try {
			parsed = JSON.parse(raw);
		} catch {
			return fresh();
		}
	}
	if (!parsed || typeof parsed !== 'object') return fresh();
	const p = parsed as Partial<ProfileSettings>;

	const globals: Globals = {
		untrackedProducts: normalizeProducts(p.untrackedProducts),
		trackedDifficulties: pickValid(
			p.trackedDifficulties,
			ALL_DIFFICULTIES,
			DEFAULT_PROFILE_SETTINGS.trackedDifficulties
		),
		playerCounts: Array.isArray(p.playerCounts)
			? [1, 2, 3, 4].filter((n) => (p.playerCounts as unknown[]).includes(n))
			: [...DEFAULT_PROFILE_SETTINGS.playerCounts],
		showStandalones: p.showStandalones !== false,
		separateStandaloneMode: p.separateStandaloneMode === true,
		trackChallenges: p.trackChallenges !== false,
		showMajorLeagueArkham: p.showMajorLeagueArkham === true,
		showMajorLeagueArkhamTeams: p.showMajorLeagueArkhamTeams !== false,
		separateSolo: p.separateSolo === true,
		excludeSoloFromMain: p.excludeSoloFromMain === true,
		separateTrueSolo: p.separateTrueSolo === true,
		showAchievements: p.showAchievements !== false,
		hideUntrackedDifficultyAchievements: p.hideUntrackedDifficultyAchievements !== false,
		trackLineInTheSand: p.trackLineInTheSand !== false,
		trackExpertise: p.trackExpertise !== false,
		orthodoxyWithoutTabooCards: p.orthodoxyWithoutTabooCards !== false,
		orthodoxyMode: ORTHODOXY_MODES.includes(p.orthodoxyMode as OrthodoxyMode)
			? (p.orthodoxyMode as OrthodoxyMode)
			: 'auto',
		epicCampaignMode: p.epicCampaignMode !== false,
		...ultimatumBoonSettings(p),
		showTrauma: p.showTrauma !== false,
		showLogSheets: p.showLogSheets !== false,
		killedAndInsanePhotos: p.killedAndInsanePhotos === true,
		showScenarioOutcomes: p.showScenarioOutcomes !== false,
		showScenarioResolutions: p.showScenarioResolutions !== false,
		showCampaignOutcomes: p.showCampaignOutcomes !== false,
		showBestEndings: p.showBestEndings !== false,
		logOnly: p.logOnly === true,
		campaignLogOnly: normalizeCampaignLogOnly(p.campaignLogOnly),
		showCampaigns: p.showCampaigns !== false,
		showPlayerCards: p.showPlayerCards !== false,
		// Settings saved without it keep the investigators with the player cards.
		showInvestigators:
			typeof p.showInvestigators === 'boolean' ? p.showInvestigators : p.showPlayerCards !== false,
		showCountedDecks: p.showCountedDecks !== false,
		showCountedPlays: p.showCountedPlays !== false,
		checkboxes: {
			splitLevels: p.checkboxes?.splitLevels === true,
			parallelApart: p.checkboxes?.parallelApart === true,
			cardsGroupBy: USAGE_GROUP_BY.includes(p.checkboxes?.cardsGroupBy as UsageGroupBy)
				? (p.checkboxes!.cardsGroupBy as UsageGroupBy)
				: 'product',
			investigatorsGroupBy: USAGE_GROUP_BY.includes(
				p.checkboxes?.investigatorsGroupBy as UsageGroupBy
			)
				? (p.checkboxes!.investigatorsGroupBy as UsageGroupBy)
				: 'product',
			showcaseSplitLevels: p.checkboxes?.showcaseSplitLevels === true,
			showcaseGroupBy: USAGE_GROUP_BY.includes(p.checkboxes?.showcaseGroupBy as UsageGroupBy)
				? (p.checkboxes!.showcaseGroupBy as UsageGroupBy)
				: 'class'
		},
		chapterOneCardsOnly: p.chapterOneCardsOnly !== false,
		chapterTwoCardsOnly: p.chapterTwoCardsOnly !== false,
		tabooVersions: TABOO_VERSIONS.includes(p.tabooVersions as TabooVersions)
			? (p.tabooVersions as TabooVersions)
			: 'both',
		respectDeckTaboo: p.respectDeckTaboo === true,
		coverageAwards: pickValid(p.coverageAwards, COVERAGE_AWARDS, [...COVERAGE_AWARDS]),
		coverageIndicators: readCoverageIndicators(p.coverageIndicators),
		stripCampaignNames: p.stripCampaignNames === true,
		stripDeckNames: p.stripDeckNames === true,
		dateDetail: DATE_DETAILS.includes(p.dateDetail as DateDetail)
			? (p.dateDetail as DateDetail)
			: 'day',
		stripOnlyOnCompile: p.stripOnlyOnCompile === true,
		combineReturnTo: p.combineReturnTo !== false,
		alwaysDefaultLayouts: p.alwaysDefaultLayouts === true
	};
	// Layouts of an unknown format can't be read: the defaults take their place.
	if (p.version !== 1) return fresh(globals);
	const defaults = freshDefaultPanes();

	const pageLayouts = Object.fromEntries(
		SHARED_PANES.map((pane) => {
			const stored = p.pageLayouts?.[pane];
			if (stored === undefined) return [pane, defaults[pane]];
			return [
				pane,
				normalizeRows(stored, (id) => {
					const def = WIDGET_BY_ID[id];
					return !!def && isSharedWidget(def) && def.panes.includes(pane);
				})
			];
		})
	) as Record<SharedPaneId, ProfileRow[]>;

	return {
		version: 1,
		...globals,
		pageLayouts,
		campaignLayouts: normalizeCampaigns(p.campaignLayouts),
		standaloneLayouts: normalizeStandalones(p.standaloneLayouts)
	};
}

/** The layouts a page shows: the stored ones, or the defaults while `alwaysDefaultLayouts` is on.
 *  Editors read the stored settings instead, so saving never overwrites the stored layouts. */
export function layoutsShown(settings: ProfileSettings): ProfileSettings {
	if (!settings.alwaysDefaultLayouts) return settings;
	return {
		...settings,
		pageLayouts: freshDefaultPanes(),
		campaignLayouts: {},
		standaloneLayouts: {}
	};
}

/** The switches a build is made with (src/lib/features.ts). */
export interface BuildFeatures {
	playerCardsOnly: boolean;
	widgetEditing: boolean;
	majorLeagueArkham: boolean;
}

/**
 * What a profile page shows under this build's switches. A player-cards-only build hides the
 * campaigns, and log-only mode with them, which only means something for campaign logs; player
 * cards and investigators always show, being all it has. A build without widget editing holds every page to its default layout, dropping what the layout editor
 * sets (per-campaign log-only, widget options). A build without Major League Arkham shows none of
 * its seasons.
 *
 * A viewer who hides campaigns (`spoiler-mode`) sees the profile as if it was compiled without them:
 * the player cards and investigators show only if the profile shows them.
 *
 * For showing only: the stored settings stay as they are, so a build's choice is never saved, and a
 * compiled `.ahlifepro` carries the owner's own settings for the build that opens it.
 */
export function shownSettings(
	settings: ProfileSettings,
	build: BuildFeatures,
	viewer: { hideCampaigns: boolean } = { hideCampaigns: false }
): ProfileSettings {
	let shown = settings;
	if (viewer.hideCampaigns && !build.playerCardsOnly)
		shown = { ...shown, showCampaigns: false, logOnly: false, campaignLogOnly: {} };
	if (build.playerCardsOnly)
		shown = {
			...shown,
			showCampaigns: false,
			showPlayerCards: true,
			showInvestigators: true,
			logOnly: false,
			campaignLogOnly: {}
		};
	if (!build.majorLeagueArkham) shown = { ...shown, showMajorLeagueArkham: false };
	if (!build.widgetEditing)
		shown = layoutsShown({ ...shown, alwaysDefaultLayouts: true, campaignLogOnly: {} });
	return shown;
}
