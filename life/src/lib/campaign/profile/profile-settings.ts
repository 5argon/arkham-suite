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
import { DECK_PANES, full, split } from './widget-def';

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

export type CampaignGroup = 'chapterOne' | 'chapterOneReturnTo' | 'chapterTwo';

/** What a widget or page is read from, for the settings that hide either: `campaigns` (campaign
 *  records), `playerCards` (decks), or `both`, hidden when either is. A page can also need
 *  `either`, hidden only when both are. */
export type Needs = 'campaigns' | 'playerCards' | 'both';
export type PageNeeds = Needs | 'either';

/** Whether the profile's settings show what a widget or page needs. */
export function shows(
	needs: PageNeeds,
	settings: Pick<ProfileSettings, 'hideCampaigns' | 'hidePlayerCards'>
): boolean {
	const campaigns = !settings.hideCampaigns;
	const playerCards = !settings.hidePlayerCards;
	switch (needs) {
		case 'campaigns':
			return campaigns;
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

type ArchiveVisibility = 'visible' | 'hidden';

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
	/** 6 counts the latest taboo list unless turned off; in 5 an absent or false `taboo` was only the
	 *  old default, so it reads as on. */
	v: 6;
	/** `null` = owns everything that is out. */
	ownedProducts: Product[] | null;
	/** Tiers whose plays count; `[]` = all tiers. */
	trackedTiers: DifficultyTier[];
	trackedCampaignGroups: CampaignGroup[];
	/** Hide unearned achievements that need an untracked difficulty. */
	hideUntrackedDifficultyAchievements: boolean;
	/** What an archive's `displayInProfile: 'default'` resolves to. */
	defaultArchiveDisplayInProfile: ArchiveVisibility;
	panes: Record<SharedPaneId, ProfileRow[]>;
	/** Campaign detail layouts by campaign slug; a missing slug uses its default layout. */
	campaigns: Record<string, ProfileRow[]>;
	/** Standalone detail layouts by page key (`side.ttn`); a missing key uses its default layout. */
	standalones: Record<string, ProfileRow[]>;
	/** Hide everything that needs data beyond the campaign log. */
	logOnly?: boolean;
	/** Log-only mode for one campaign, by slug. */
	campaignLogOnly?: Record<string, boolean>;
	/** Hide the campaigns: the Campaigns and Standalones pages, every widget read from campaign
	 *  records, and the records on the Player Cards and Investigators pages. */
	hideCampaigns?: boolean;
	/** Hide the Player Cards and Investigators pages and their widgets, which are read from decks. */
	hidePlayerCards?: boolean;
	/** Keep the decks behind a count to themselves: no count can be clicked to list them. */
	hideCountedDecks?: boolean;
	/** Widgets' "Lv. 0 / Lv. 1~5" checkboxes start ticked. */
	splitLevels?: boolean;
	/** The checkbox counting parallel investigators apart starts ticked. */
	parallelApart?: boolean;
	/** A Chapter 1 investigator's player card widgets count only Chapter 1 cards. */
	chapterOneCardsOnly?: boolean;
	/** A Chapter 2 investigator's player card widgets count only Chapter 2 cards. */
	chapterTwoCardsOnly?: boolean;
	/** Each card counts as both its printed text and the latest taboo list's, for every deck, and the
	 *  Extra page shows the cards that list forbids. On unless turned off. */
	taboo?: boolean;
	/** The coverage awards given; `[]` gives none. */
	coverageAwards: CoverageAward[];
	/** How they show; stars only when absent. */
	coverageIndicators?: CoverageIndicators;
	/** Take the players' own campaign names out of the `.ahlifepro` file. */
	stripCampaignNames?: boolean;
	/** Take their deck names out of it. */
	stripDeckNames?: boolean;
	/** Take the dates out of it, keeping their order. */
	stripDates?: boolean;
	/** Take those out of the private profiles too. */
	stripPrivateToo?: boolean;
	/** Treat each Return-to box's plays as plays of its original campaign: one campaign everywhere,
	 *  with the Return-to box's extra scenarios and endings joined in, and no Return-to pages. */
	combineReturnTo?: boolean;
	/** Show every page with its default layout. The stored layouts stay, for when it is off. */
	alwaysDefaultLayouts?: boolean;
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
		investigatorsHome: [full('investigatorCareer'), full('investigatorUsage')],
		investigatorClassDetail: [full('investigatorCareer'), full('investigatorUsage')],
		investigatorDetail: [
			full('investigatorHeader'),
			full('investigatorVersions'),
			full('investigatorDecks'),
			full('playerCardUsage'),
			full('investigatorFavoriteCards'),
			full('investigatorUpgradedCards'),
			full('investigatorSpecialists')
		]
	};
}

export const DEFAULT_PROFILE_SETTINGS: ProfileSettings = {
	v: 6,
	ownedProducts: null,
	trackedTiers: ['standard', 'hard'],
	trackedCampaignGroups: [...ALL_CAMPAIGN_GROUPS],
	hideUntrackedDifficultyAchievements: true,
	defaultArchiveDisplayInProfile: 'visible',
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
	stripDates: false,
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

/** Widget ids a stored layout may still name, with the id each one became. */
const RENAMED_WIDGETS: Record<string, string> = {
	fortuneEvents: 'fortuneCards',
	investigatorRoster: 'investigatorUsage',
	cardLoadout: 'cardSlots',
	yorickSoakAssets: 'yorickExpendableAssets',
	ritaEvade: 'evadeActionUsage',
	ritaEvadePayoff: 'evadePayoffUsage',
	jennyBigMoney: 'bigMoneyUsage',
	jennyBigSpending: 'bigSpendingUsage',
	ritaEvadeConsequence: 'evadeConsequenceUsage',
	regularSpell: 'marieSpellAssets',
	marieSpellActions: 'marieSpellAssets',
	tommySoakAssets: 'tommyBigSoak'
};

/** Widgets no longer offered on a pane, with the one that took their place there. */
const REPLACED_ON_PANE: Partial<Record<SharedPaneId, Record<string, string>>> = {
	home: { clearGrid: 'campaignOverview' },
	campaignsHome: {
		campaignTiles: 'campaignOverview',
		campaignTilesChapterOne: 'campaignOverview',
		campaignTilesChapterTwo: 'campaignOverview'
	},
	cardClassDetail: { level5Cards: 'classLevel3To5Cards' }
};

function normalizeSlot(
	raw: unknown,
	seen: Set<string>,
	allowFullWidth: boolean,
	allows: (id: string) => boolean,
	replaced: Record<string, string> = {}
): WidgetSlot | null {
	if (!raw || typeof raw !== 'object') return null;
	const { id: stored, config } = raw as WidgetSlot;
	const renamed = typeof stored === 'string' ? (RENAMED_WIDGETS[stored] ?? stored) : stored;
	// A replacing widget takes none of the options of the one it replaces.
	const replacement = typeof renamed === 'string' ? replaced[renamed] : undefined;
	const id = replacement ?? renamed;
	if (typeof id !== 'string' || !allows(id) || seen.has(id)) return null;
	if (!allowFullWidth && isFullWidth(id)) return null;
	seen.add(id);
	return config && !replacement ? { id, config } : { id };
}

function normalizeRows(
	raw: unknown,
	allows: (id: string) => boolean,
	replaced: Record<string, string> = {}
): ProfileRow[] {
	if (!Array.isArray(raw)) return [];
	const seen = new Set<string>();
	const out: ProfileRow[] = [];
	for (const r of raw) {
		if (!r || typeof r !== 'object') continue;
		if (r.kind === 'full') {
			const slot = normalizeSlot(r.slot, seen, true, allows, replaced);
			if (slot) out.push({ kind: 'full', slot });
		} else if (r.kind === 'split') {
			const left = normalizeSlot(r.left, seen, false, allows, replaced);
			const right = normalizeSlot(r.right, seen, false, allows, replaced);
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

/** Settings saved before `combineReturnTo` had two switches: counting Return-to plays toward the
 *  original, and hiding the Return-to pages. Both on is what combining means. */
function readCombineReturnTo(p: Record<string, unknown>): boolean {
	if (typeof p.combineReturnTo === 'boolean') return p.combineReturnTo;
	return p.mergeReturnToStats !== false && p.hideReturnToCampaigns === true;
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
		trackedCampaignGroups: pickValid(p.trackedCampaignGroups, ALL_CAMPAIGN_GROUPS, [
			...ALL_CAMPAIGN_GROUPS
		]),
		hideUntrackedDifficultyAchievements: p.hideUntrackedDifficultyAchievements !== false,
		defaultArchiveDisplayInProfile:
			p.defaultArchiveDisplayInProfile === 'hidden' ? 'hidden' : 'visible',
		logOnly: p.logOnly === true,
		campaignLogOnly: normalizeCampaignLogOnly(p.campaignLogOnly),
		hideCampaigns: p.hideCampaigns === true,
		// `campaignCategoriesOnly` is the older name of the same setting.
		hidePlayerCards:
			p.hidePlayerCards === true ||
			(p as { campaignCategoriesOnly?: boolean }).campaignCategoriesOnly === true,
		hideCountedDecks: p.hideCountedDecks === true,
		splitLevels: p.splitLevels === true,
		parallelApart: p.parallelApart === true,
		chapterOneCardsOnly: p.chapterOneCardsOnly === true,
		chapterTwoCardsOnly: p.chapterTwoCardsOnly === true,
		taboo: (p as { v?: number }).v === 6 ? p.taboo !== false : true,
		coverageAwards: pickValid(p.coverageAwards, COVERAGE_AWARDS, [...COVERAGE_AWARDS]),
		coverageIndicators: readCoverageIndicators(p.coverageIndicators),
		stripCampaignNames: p.stripCampaignNames === true,
		stripDeckNames: p.stripDeckNames === true,
		stripDates: p.stripDates === true,
		stripPrivateToo: p.stripPrivateToo === true,
		combineReturnTo: readCombineReturnTo(p),
		alwaysDefaultLayouts: p.alwaysDefaultLayouts === true
	};
	// Format 4 predates the rebuilt Player Cards and Investigators pages: those pages take the new
	// defaults, every other layout is kept.
	const version = (p as { v?: number }).v;
	if (version !== 4 && version !== 5 && version !== 6) return fresh(globals);
	const defaults = freshDefaultPanes();

	const panes = Object.fromEntries(
		SHARED_PANES.map((pane) => {
			const stored = p.panes?.[pane];
			if (stored === undefined || (version === 4 && DECK_PANES.includes(pane)))
				return [pane, defaults[pane]];
			return [
				pane,
				normalizeRows(
					stored,
					(id) => {
						const def = WIDGET_BY_ID[id];
						return !!def && isSharedWidget(def) && def.panes.includes(pane);
					},
					REPLACED_ON_PANE[pane]
				)
			];
		})
	) as Record<SharedPaneId, ProfileRow[]>;

	return {
		v: 6,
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
