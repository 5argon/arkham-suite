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

const PRODUCT_VALUES = new Set<string>(Object.values(Product));

export type DifficultyTier = 'easy' | 'standard' | 'hard' | 'expert';
export const ALL_TIERS: readonly DifficultyTier[] = ['easy', 'standard', 'hard', 'expert'];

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

export type CampaignGroup = 'chapterOne' | 'chapterOneReturnTo' | 'chapterTwo';
/** The groups Tracked Campaign Groups picks from. A Return-to box counts with Chapter One; whether
 *  its plays stand apart is the Return-to Campaigns setting's to say. */
export type TrackedCampaignGroup = Exclude<CampaignGroup, 'chapterOneReturnTo'>;
export const TRACKABLE_CAMPAIGN_GROUPS: readonly TrackedCampaignGroup[] = [
	'chapterOne',
	'chapterTwo'
];

/** What a widget or page is read from, for the settings that hide either: `campaigns` (campaign
 *  records), `standalones` (Standalone Mode plays, hidden with the campaigns or on their own),
 *  `playerCards` (decks), or `both`, hidden when either is. A page can also need `either`, hidden
 *  only when both are. */
export type Needs = 'campaigns' | 'standalones' | 'playerCards' | 'both';
export type PageNeeds = Needs | 'either';

/** Whether the profile's settings show what a widget or page needs. */
export function shows(
	needs: PageNeeds,
	settings: Pick<ProfileSettings, 'hideCampaigns' | 'hidePlayerCards' | 'trackStandalones'>
): boolean {
	const campaigns = !settings.hideCampaigns;
	const playerCards = !settings.hidePlayerCards;
	switch (needs) {
		case 'campaigns':
			return campaigns;
		case 'standalones':
			return campaigns && settings.trackStandalones;
		case 'playerCards':
			return playerCards;
		case 'both':
			return campaigns && playerCards;
		case 'either':
			return campaigns || playerCards;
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
	| 'standaloneDetail'
	| 'cardsHome'
	| 'cardClassDetail'
	| 'cardsCore'
	| 'cardsAsset'
	| 'cardsEvent'
	| 'cardsSkill'
	| 'cardsKeywords'
	| 'cardsLevels'
	| 'cardsExtra'
	| 'cardsIllustrator'
	| 'cardsMultiClass'
	| 'investigatorsHome'
	/** The class pages and the by-stat pages. */
	| 'investigatorClassDetail'
	| 'investigatorDetail';

/** Panes with one stored layout. Each campaign's and standalone's detail page has its own instead. */
export type SharedPaneId = Exclude<PaneId, 'campaignDetail' | 'standaloneDetail'>;
export const SHARED_PANES: readonly SharedPaneId[] = [
	'home',
	'campaignsHome',
	'cardsHome',
	'cardClassDetail',
	'cardsCore',
	'cardsAsset',
	'cardsEvent',
	'cardsSkill',
	'cardsKeywords',
	'cardsLevels',
	'cardsExtra',
	'cardsIllustrator',
	'cardsMultiClass',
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

export interface ProfileSettings {
	v: 1;
	/** `null` = owns everything that is out. */
	ownedProducts: Product[] | null;
	/** Tiers whose plays count; `[]` = all tiers. */
	trackedTiers: DifficultyTier[];
	trackedCampaignGroups: TrackedCampaignGroup[];
	/** Standalone Mode plays count, with a Standalones page and standalone widgets. Off leaves them
	 *  out of every campaign stat; side stories played inside a campaign still count with it. */
	trackStandalones: boolean;
	/** With them, a campaign's own scenarios played in Standalone Mode count too, not only the
	 *  Scenario Packs'. Few play that way, so it starts off. */
	trackCampaignStandalones: boolean;
	/** Hide unearned achievements that need an untracked difficulty. */
	hideUntrackedDifficultyAchievements: boolean;
	/** Show the trauma, death and insanity recorded on campaign decks, on the Investigators pages. */
	showTrauma: boolean;
	panes: Record<SharedPaneId, ProfileRow[]>;
	/** Campaign detail layouts by campaign slug; a missing slug uses its default layout. */
	campaigns: Record<string, ProfileRow[]>;
	/** Standalone detail layouts by page key (`side.ttn`); a missing key uses its default layout. */
	standalones: Record<string, ProfileRow[]>;
	/** Hide everything that needs data beyond the campaign log. */
	logOnly: boolean;
	/** Log-only mode for one campaign, by slug. */
	campaignLogOnly: Record<string, boolean>;
	/** Hide the campaigns: the Campaigns and Standalones pages, every widget read from campaign
	 *  records, and the records on the Player Cards and Investigators pages. */
	hideCampaigns: boolean;
	/** Hide the Player Cards and Investigators pages and their widgets, which are read from decks. */
	hidePlayerCards: boolean;
	/** Keep the decks behind a count to themselves: no count can be clicked to list them. */
	hideCountedDecks: boolean;
	/** Widgets' "Lv. 0 / Lv. 1~5" checkboxes start ticked. */
	splitLevels: boolean;
	/** The checkbox counting parallel investigators apart starts ticked. */
	parallelApart: boolean;
	/** A Chapter 1 investigator's player card widgets count only Chapter 1 cards. */
	chapterOneCardsOnly: boolean;
	/** A Chapter 2 investigator's player card widgets count only Chapter 2 cards. */
	chapterTwoCardsOnly: boolean;
	/** Each card counts as both its printed text and the latest taboo list's, for every deck, and the
	 *  Extra page shows the cards that list forbids. On unless turned off. */
	taboo: boolean;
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
	/** Take those out of the private profiles too. */
	stripPrivateToo: boolean;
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
			full('rewardsUnlocked')
		],
		campaignsHome: [
			full('campaignOverview'),
			full('clearGrid'),
			split('campaignsPlayed', 'winLossRecord'),
			full('allAchievements'),
			full('calendar')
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
			full('magnifyingGlass'),
			full('milanDorothy'),
			full('rogueStaples'),
			full('shrivellingCosmicFlame'),
			full('wardArcaneInitiate'),
			full('survivorStaples'),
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
			full('viciousBlowDeduction'),
			full('charismaRelic')
		],
		cardsAsset: [
			full('assetsByClass'),
			full('alliesByClass'),
			full('assetsByCost'),
			full('cardSlots'),
			full('weaponAssets'),
			full('firearmAssets'),
			full('meleeAssets'),
			full('toolAssets'),
			full('spellAssets'),
			full('tomeAssets'),
			full('relicAssets'),
			full('creatureAssets'),
			full('handAssets'),
			full('twoHandedAssets'),
			full('arcaneAssets'),
			full('spellActionAssets'),
			full('allyAssets'),
			full('passiveBoostAssets'),
			full('chargeAssets'),
			full('secretAssets'),
			full('ammoAssets'),
			full('supplyAssets'),
			full('accessoryAssets'),
			full('bodyAssets'),
			full('footwearAssets'),
			full('resourceTalents'),
			full('tarotCards'),
			full('covenantCards'),
			full('multiClassTalents'),
			full('maskCards'),
			full('permanentCards')
		],
		cardsEvent: [
			full('eventsByClass'),
			full('eventsByCost'),
			full('tacticEvents'),
			full('insightEvents'),
			full('trickEvents'),
			full('spiritEvents'),
			full('dilemmaEvents'),
			full('boldFatedEvents'),
			full('doubleEvents'),
			full('fastEvents'),
			full('fightEvents'),
			full('evadeEvents'),
			full('investigateEvents'),
			full('parleyEvents')
		],
		cardsSkill: [
			full('skillCards'),
			full('skillsByClass'),
			full('practicedSkills'),
			full('innateSkills'),
			full('developedSkills'),
			full('fortuneSkills'),
			full('gambitSkills'),
			full('expertSkills'),
			full('deckIcons'),
			full('desperateCards'),
			full('innateCards'),
			full('eoteLevelOneSkills'),
			full('coreNeutralSkillUpgrades'),
			full('coreSetNeutralSkills')
		],
		cardsKeywords: [
			full('permanentCards'),
			full('exceptionalCards'),
			full('researchedCards'),
			full('exileCards'),
			full('myriadCards'),
			full('bondedSearchingCards'),
			full('customizableCards')
		],
		cardsLevels: [
			full('xpSpending'),
			full('level1Cards'),
			full('level2Cards'),
			full('level3Cards'),
			full('level4Cards'),
			full('level5Cards')
		],
		cardsExtra: [
			full('xpCards'),
			full('forbiddenCards'),
			full('healingCards'),
			full('economyCards'),
			full('resourceGainCards'),
			full('discountCards'),
			full('blessCurseCards'),
			full('blessedCursedCards'),
			full('improvisedCards'),
			full('gambitCards'),
			full('fortuneCards'),
			full('doomPlayCards'),
			full('agendaDoomCards'),
			full('phaseCards'),
			full('extraActionCards'),
			full('actionCountPayoffCards'),
			full('drawTriggerCards'),
			full('treacheryHandlingCards'),
			full('tankCards'),
			full('chargeSupportCards'),
			full('secretSupportCards'),
			full('ammoSupportCards'),
			full('supplySupportCards'),
			full('thornsCards'),
			full('hurtPayoffCards'),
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
			full('damageCards'),
			full('failBenefitCards'),
			full('evidenceCards'),
			full('firearmSupportCards'),
			full('synergyCards'),
			full('specialistCards')
		],
		cardsIllustrator: ILLUSTRATORS.map((i) => full(i.id)),
		cardsMultiClass: [
			full('multiClassCards'),
			full('circleUndoneMultiClass'),
			full('multiClassAccess')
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
			full('playerCardUsage'),
			full('investigatorFavoriteCards'),
			full('investigatorUpgradedCards'),
			full('investigatorSpecialists')
		]
	};
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
	v: 1,
	ownedProducts: null,
	trackedTiers: ['standard', 'hard'],
	trackedCampaignGroups: [...TRACKABLE_CAMPAIGN_GROUPS],
	trackStandalones: true,
	trackCampaignStandalones: false,
	hideUntrackedDifficultyAchievements: true,
	showTrauma: true,
	panes: freshDefaultPanes(),
	campaigns: {},
	standalones: {},
	logOnly: false,
	campaignLogOnly: {},
	hideCampaigns: false,
	hidePlayerCards: false,
	hideCountedDecks: false,
	splitLevels: false,
	parallelApart: false,
	chapterOneCardsOnly: false,
	chapterTwoCardsOnly: false,
	taboo: true,
	coverageAwards: [...COVERAGE_AWARDS],
	coverageIndicators: { ...DEFAULT_COVERAGE_INDICATORS },
	stripCampaignNames: false,
	stripDeckNames: false,
	dateDetail: 'day',
	stripPrivateToo: false,
	combineReturnTo: false,
	alwaysDefaultLayouts: false
};

type Globals = Omit<ProfileSettings, 'v' | 'panes' | 'campaigns' | 'standalones'>;

function fresh(globals: Partial<Globals> = {}): ProfileSettings {
	return {
		...structuredClone(DEFAULT_PROFILE_SETTINGS),
		...globals,
		panes: freshDefaultPanes(),
		campaigns: {},
		standalones: {}
	};
}

function pickValid<T extends string | number>(
	raw: unknown,
	allowed: readonly T[],
	fallback: T[]
): T[] {
	return Array.isArray(raw) ? raw.filter((x): x is T => allowed.includes(x)) : [...fallback];
}

function normalizeOwned(raw: unknown): Product[] | null {
	if (!Array.isArray(raw)) return null;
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
		ownedProducts: normalizeOwned(p.ownedProducts),
		trackedTiers: pickValid(p.trackedTiers, ALL_TIERS, DEFAULT_PROFILE_SETTINGS.trackedTiers),
		trackedCampaignGroups: pickValid(p.trackedCampaignGroups, TRACKABLE_CAMPAIGN_GROUPS, [
			...TRACKABLE_CAMPAIGN_GROUPS
		]),
		trackStandalones: p.trackStandalones !== false,
		trackCampaignStandalones: p.trackCampaignStandalones === true,
		hideUntrackedDifficultyAchievements: p.hideUntrackedDifficultyAchievements !== false,
		showTrauma: p.showTrauma !== false,
		logOnly: p.logOnly === true,
		campaignLogOnly: normalizeCampaignLogOnly(p.campaignLogOnly),
		hideCampaigns: p.hideCampaigns === true,
		hidePlayerCards: p.hidePlayerCards === true,
		hideCountedDecks: p.hideCountedDecks === true,
		splitLevels: p.splitLevels === true,
		parallelApart: p.parallelApart === true,
		chapterOneCardsOnly: p.chapterOneCardsOnly === true,
		chapterTwoCardsOnly: p.chapterTwoCardsOnly === true,
		taboo: p.taboo !== false,
		coverageAwards: pickValid(p.coverageAwards, COVERAGE_AWARDS, [...COVERAGE_AWARDS]),
		coverageIndicators: readCoverageIndicators(p.coverageIndicators),
		stripCampaignNames: p.stripCampaignNames === true,
		stripDeckNames: p.stripDeckNames === true,
		dateDetail: DATE_DETAILS.includes(p.dateDetail as DateDetail)
			? (p.dateDetail as DateDetail)
			: 'day',
		stripPrivateToo: p.stripPrivateToo === true,
		combineReturnTo: p.combineReturnTo === true,
		alwaysDefaultLayouts: p.alwaysDefaultLayouts === true
	};
	// Layouts of an unknown format can't be read: the defaults take their place.
	if (p.v !== 1) return fresh(globals);
	const defaults = freshDefaultPanes();

	const panes = Object.fromEntries(
		SHARED_PANES.map((pane) => {
			const stored = p.panes?.[pane];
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
		v: 1,
		...globals,
		panes,
		campaigns: normalizeCampaigns(p.campaigns),
		standalones: normalizeStandalones(p.standalones)
	};
}

/** The layouts a page shows: the stored ones, or the defaults while `alwaysDefaultLayouts` is on.
 *  Editors read the stored settings instead, so saving never overwrites the stored layouts. */
export function pageLayouts(settings: ProfileSettings): ProfileSettings {
	if (!settings.alwaysDefaultLayouts) return settings;
	return { ...settings, panes: freshDefaultPanes(), campaigns: {}, standalones: {} };
}

/** The switches a build is made with (src/lib/features.ts). */
export interface BuildFeatures {
	playerCardsOnly: boolean;
	widgetEditing: boolean;
}

/**
 * What a profile page shows under this build's switches. A player-cards-only build hides the
 * campaigns, and log-only mode with them, which only means something for campaign logs; player
 * cards always show, being all it has. A build
 * without widget editing holds every page to its default layout, dropping what the layout editor
 * sets (per-campaign log-only, widget options).
 *
 * For showing only: the stored settings stay as they are, so a build's choice is never saved, and a
 * compiled `.ahlifepro` carries the owner's own settings for the build that opens it.
 */
export function shownSettings(settings: ProfileSettings, build: BuildFeatures): ProfileSettings {
	let shown = settings;
	if (build.playerCardsOnly)
		shown = {
			...shown,
			hideCampaigns: true,
			hidePlayerCards: false,
			logOnly: false,
			campaignLogOnly: {}
		};
	if (!build.widgetEditing)
		shown = pageLayouts({ ...shown, alwaysDefaultLayouts: true, campaignLogOnly: {} });
	return shown;
}
