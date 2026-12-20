/** The shapes of a profile payload, shared by its builder and the profile components. */

import type { MajorLeagueArkhamSeason } from '$lib/campaign/mla/major-league-arkham';
import type { RefractionUse, UltimatumBoonUse } from '$lib/campaign/records/ultimatum-boon-usage';
import type { CardCode } from '@5argon/arkham-kohaku';
import type { ProfileFamily } from '$lib/campaign/achievements/achievement-aggregate';
import type {
	CampaignEndings,
	WinLossRecord,
	ClearGridRow,
	ClearState,
	PlayEnding
} from '$lib/campaign/outcomes/clear-status';
import type { CampaignScenarios } from '$lib/campaign/stats/scenario-stats';
import type { CampaignStandaloneUsage } from '$lib/campaign/outcomes/standalone-usage';
import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
import type { DeckEnd, DeckTrauma } from '$lib/campaign/decks/deck-trauma';
import type { BespokeBlobs } from '$lib/campaign/campaigns/registry';
import type { RewardUnlock } from '$lib/campaign/rewards/rewards';
import type { StandaloneBlobs } from '$lib/campaign/standalones/registry';
import type { SlotValue } from '$lib/campaign/log-sheet/types';
import type { DateDetail, ProfileSettings } from '$lib/campaign/profile/profile-settings';
import type { Difficulty } from '$lib/database/document';
import type {
	CampaignSpecialInteractions,
	SpecialInteractionsPartial
} from '$lib/campaign/outcomes/special-interactions';

/** Who a profile is about, baked in so a compiled profile renders its own header. */
export interface ProfileSubject {
	kind: 'account' | 'player' | 'group' | 'unknown';
	/** `'__account__'`, a roster member player code or a play group code. */
	playerCode: string;
	name: string;
	/** The avatar's investigator code; null for groups. */
	iconCardCode: string | null;
	/** A group's members; empty otherwise. */
	members: { name: string; iconCardCode: string | null }[];
}

/** A campaign listed on a profile. Dates are ms since epoch, or places in order when stripped. */
export interface ProfileCampaign {
	id: string;
	/** The player's own; null when stripped (`stripPayload`). */
	title: string | null;
	campaignCode: string;
	difficulty: Difficulty;
	/** Resolved from participants when set to auto; null when unknown. */
	playerCount: number | null;
	/** A one-player play where one person piloted several decks. */
	multiHanded?: true;
	/** A multi-handed play's hands, once numbered: the X of "X-Handed Solo". */
	hands?: number;
	finishDate: number | null;
	startDate: number | null;
	/** Who played it, with their avatar's investigator. Player names are public. */
	players: { name: string; iconCardCode: string }[];
}

/** The one deck behind a card used exactly once. */
export interface UsedOnceContext {
	/** The player's player code; null when no one owns the deck. */
	owner: string | null;
	investigator: CardCode;
	/** Null for a detached deck. */
	campaignId: string | null;
}

/** Where a card used in exactly one deck was used, keyed by the card's canonical printing. */
export interface UsedOnceEntry {
	investigator: CardCode;
	/** In a group's profile, whose deck it was: an index into the subject's `members`. */
	member?: number;
	campaignId: string;
	campaignCode: string;
	/** Null when stripped. */
	campaignTitle: string | null;
	difficulty: Difficulty;
	finishDate: number | null;
}
export type UsedOnceMap = Record<CardCode, UsedOnceEntry>;

/** A deck's copies of the cards the neutral-card insight widgets track (decks with none are omitted). */
export interface InsightDeck {
	/** The deck's id in `deckHistory`; unset for a deck the profile doesn't list. */
	id?: string;
	investigator: CardCode;
	/** Card code → most copies in any version: answers "ever used", not "had N at once". */
	slots: Record<CardCode, number>;
	/** Most distinct core neutral cantrips (Guts, Perception, Overpower, Manual Dexterity) in one version. */
	cantripMax: number;
}

/** How the decks that could include a card (e.g. Vicious Blow) used it, over every deck. */
export interface EligibilityInsight {
	/** Decks whose investigator can include the card. */
	canUse: number;
	/** Eligible decks that ran it in any version. */
	used: number;
	/** Each `*Investigators` list holds up to three examples. */
	usedInvestigators: CardCode[];
	/** Eligible decks that never ran it, of the `notUsedOf` whose investigator is strong enough to be
	 *  called out for it (every eligible deck, for a check that asks for no strength). */
	notUsed: number;
	notUsedOf: number;
	notUsedInvestigators: CardCode[];
	/** Used decks that dropped every printing by their final version, without upgrading it. */
	removed: number;
	removedInvestigators: CardCode[];
	/** Used decks that kept a printing in their final version. */
	neverRemovedInvestigators: CardCode[];
}

/** A deck's best version for the Charisma (allies) or Relic Hunter (accessories) tables. */
export interface DeckTopEntry {
	investigator: CardCode;
	/** Charisma / Relic Hunter copies in that version. */
	count: number;
	/** Allies / accessories in that version, the ranking metric. */
	total: number;
	cards: { code: CardCode; copies: number }[];
}

/** A customizable card across decks, from each deck's furthest upgrade. */
export interface CustomizableCardUsage {
	/** Level → decks that reached it. */
	levels: Record<string, number>;
	/** Option index → decks that unlocked it, with up to three recent investigators. */
	options: Record<string, { count: number; recent: CardCode[] }>;
}
export type CustomizableUsage = Record<CardCode, CustomizableCardUsage>;

export interface ProfileAchievementsData {
	families: ProfileFamily[];
}

export interface CalendarEntry {
	campaignId: string;
	/** Null when stripped. */
	title: string | null;
	campaignCode: string;
	family: string;
	difficulty: string;
	/** The finish date, else the start date. */
	date: number | null;
	dateKind: 'finish' | 'start' | null;
	outcome: ClearState | null;
	/** The ending the play counts under: its campaign log key and kind. Null while none is recorded. */
	ending: PlayEnding | null;
	/** The investigator of every deck in the play, whoever played it, as printed on its front. */
	investigators: CardCode[];
}

/** A card with how many deck chains count toward it. */
export interface CardCount {
	code: CardCode;
	decks: number;
	/** A customizable card's decks by the options they unlocked: the option indexes joined by commas,
	 *  '' for none. */
	unlocked?: Record<string, number>;
	/** Of `decks`, those that hold the card as the latest taboo list has it. */
	taboo?: TabooHeld;
}

/** The decks of a card's count that hold it as the latest taboo list has it: those built with that list
 *  or with an earlier one that changed the card the same way. */
export interface TabooHeld {
	decks: number;
	/** A customizable card's, by what they unlocked, as `CardCount.unlocked`. */
	unlocked?: Record<string, number>;
}

/** Sums over deck lists: how many have a list, and how many player cards they hold. */
export interface DeckTotals {
	/** Decks with a decklist. */
	withList: number;
	/** Player-card copies in the final lists (no permanents, weaknesses or signatures). */
	size: number;
}

/** The deckbuilding choices an investigator was built under; each field is set when chosen. */
export interface DeckOptions {
	/** The class picked from a choice (Tony Morgan's second class). */
	class?: string;
	/** Both classes picked (Lola Hayes, Charlie Kane). */
	classes?: [string, string];
	/** A named option (Wendy Adams' `blessed`, Marion Tavares' `gambit`). */
	option?: string;
	/** A chosen deck size (Mandy Thompson). */
	deckSize?: number;
}

/** One set of deckbuilding choices and the decks built under it. */
export interface DeckChoice {
	options: DeckOptions;
	decks: number;
}

export type DeckSource = 'campaign' | 'standalone' | 'detached';

/** One deck chain the subject played, from its investigator and its versions. */
export interface DeckEntry {
	id: string;
	/** The player's player code; null when no one owns it. */
	owner: string | null;
	/** The campaign or standalone it was played in; null for a detached deck. */
	campaignId: string | null;
	/** Played in a campaign, in a Standalone Archive, or detached: recorded on the Decks page
	 *  without either. */
	source: DeckSource;
	/** The investigator's canonical printing: every reprint and parallel shares it. */
	investigator: CardCode;
	/** The investigator's class. */
	class: string;
	/** Which side was the parallel printing. */
	parallel?: 'front' | 'back' | 'both';
	options?: DeckOptions;
	/** The deck's own name. */
	name: string;
	/** Versions after the first. */
	upgrades: number;
	/** XP spent over every upgrade. */
	xp: number;
	/** The XP it had earned by each version, the first's starting XP first; unset for a deck never
	 *  upgraded. */
	earnedXp?: number[];
	/** Cards of `cards` that came in after the first version, by the version they came in at. */
	cardsIn?: Record<CardCode, number>;
	/** Cards of `cards` that went missing before the last version, by the first version without them. */
	cardsOut?: Record<CardCode, number>;
	/** Its final list's sums; `withList` is 0 for a deck recorded without a decklist. */
	totals: DeckTotals;
	/** Canonical codes of the player cards it counts for, over every version. */
	cards: CardCode[];
	/** Canonical codes of the basic weaknesses it drew, over every version. */
	weaknesses?: CardCode[];
	/** Canonical codes of the cards it splashed, in any version. */
	splashes?: CardCode[];
	/** Canonical codes of the player cards of its extra deck, in any version (parallel Jim Culver's
	 *  spirit deck). */
	extraDeck?: CardCode[];
	/** What its campaign did to the investigator, when recorded; never on a detached or standalone deck. */
	trauma?: DeckTrauma;
	/** The investigators of the other decks of its campaign or standalone, whoever played them, by
	 *  canonical printing; unset for a detached deck or one played alone. */
	teammates?: CardCode[];
	/** Codes of the cards it chose of those its investigator offers (Roland Banks's Directives, Lily
	 *  Chen's Disciplines). */
	chosenCards?: CardCode[];
	/** Those it added after deck creation. */
	chosenLater?: CardCode[];
	/** How it treated each tracked card it could include (`eligibilityTargets`). */
	checks?: Record<string, DeckCheck>;
	/** How it customized each customizable card it ran, at its furthest. */
	customized?: Record<CardCode, DeckCustomization>;
	/** The cards of the latest taboo list it holds as that list has them: those its version that took
	 *  each in was built under that list, or under an earlier one that changed the card the same way. */
	tabooHeld?: CardCode[];
	/** Which classes each multi-class card it ran got in by. */
	access?: Record<CardCode, string[]>;
}

/** Multi-class card → class → the decks whose investigator can include the card by that class. */
export type MultiClassAccess = Record<CardCode, Record<string, number>>;

export interface DeckCustomization {
	level: number;
	/** Indexes of the options unlocked. */
	options: number[];
}

/** A deck's treatment of a tracked card: used and kept (or upgraded), used and removed, or not used
 *  by an investigator strong enough to be called out for it. */
export type DeckCheck = 'kept' | 'removed' | 'notUsed';

/** How the subject's decks used one player card, keyed by its canonical printing. */
export interface CardStat {
	/** Deck chains that ran it in any version. */
	decks: number;
	/** Decks that bought it with XP: a levelled card missing from the first version. */
	bought: number;
	/** A customizable card's decks by the options they unlocked, as `CardCount.unlocked`. */
	unlocked?: Record<string, number>;
	/** Of `decks`, those holding the latest taboo version, as `CardCount.taboo`. */
	taboo?: TabooHeld;
}

/** What one investigator's decks ran, keyed by the canonical printing. */
export interface InvestigatorDecks {
	code: CardCode;
	/** Every player card they ran, most first. */
	cards: CardCount[];
	/** The decks whose extra deck had each card, most first (parallel Jim Culver's spirit deck). */
	extraDeck: CardCount[];
	/** Every player card their decks with the parallel front ran. */
	parallelFrontCards: CardCount[];
	/** Every player card their decks with the parallel back ran. */
	parallelBackCards: CardCount[];
	/** The cards their decks splashed, most first: those only an allowance of a few level 0 cards ("up to
	 *  five level 0 cards from any other classes") let in. */
	splashes: CardCount[];
	/** The cards their decks chose of those the investigator offers (Roland Banks's Directives, Lily
	 *  Chen's Disciplines), most first; `later` of the decks added it after deck creation. */
	chosenCards: (CardCount & { later: number })[];
}

/** The outcome of a tracked campaign play. */
export interface PlayOutcome {
	outcome: ClearState | null;
	difficulty: string;
	family: string;
}

/** A deck joined with its campaign: the row of a deck history. */
export interface DeckHistoryEntry extends Omit<DeckEntry, 'owner' | 'name'> {
	/** The deck's own name; null when stripped. */
	name: string | null;
	/** Empty for a deck the profile doesn't list (neither detached nor of a listed campaign), whose
	 *  `weaknesses`, `splashes`, `extraDeck`, `chosenCards`, `chosenLater`, `checks`,
	 *  `customized`, `tabooHeld`, `access`, `cardsIn`, `cardsOut` and `member` are unset
	 *  too. */
	cards: CardCode[];
	/** In a group's profile, whose deck it is: an index into the subject's `members`. */
	member?: number;
	/** The campaign's finish date, else its start date. */
	date: number | null;
	/** The campaign, when it is listed on the profile. */
	campaign: {
		/** Null when stripped. */
		title: string | null;
		campaignCode: string;
		difficulty: string;
		playerCount: number | null;
		/** A one-player play where one person piloted several decks. */
		multiHanded?: true;
		/** Its hands, once numbered. */
		hands?: number;
	} | null;
	/** How the campaign ended; null when no ending is recorded or the play is not tracked. */
	outcome: ClearState | null;
	/** The difficulty of a play with an outcome. */
	difficulty: string | null;
}

/** Everything the subject did with one investigator. */
export interface InvestigatorCareer extends InvestigatorDecks, DeckSums {
	class: string;
	firstPlayed: number | null;
	lastPlayed: number | null;
	/** Each distinct set of deckbuilding choices played, with its decks. */
	choices: DeckChoice[];
	/** Decks built on a back that asks for a choice, with none recorded. */
	unrecordedChoices: number;
	/** Decks that used a parallel side. */
	parallelDecks: number;
	/** Decks with the parallel front, and with the parallel back; a deck with both counts in each. */
	parallelFrontDecks: number;
	parallelBackDecks: number;
}

/** What a set of decks adds up to: the whole career, one class or one investigator. */
export interface DeckSums {
	decks: number;
	xp: number;
	upgrades: number;
	totals: DeckTotals;
}

/** The subject's decks of one investigator class. */
export interface ClassCareer extends DeckSums {
	class: string;
}

/** The subject's decks of the investigators of one by-stat page (`dominantStats`): each skill they
 *  have 4 or more of, or `other` without any. A deck counts in each of its investigator's. */
export interface StatCareer extends DeckSums {
	stat: string;
}

/** Lifetime sums over every deck. */
export interface DeckCareer extends DeckSums {
	/** In class order, classes without a deck left out. */
	classes: ClassCareer[];
	/** In page order, stats without a deck left out. */
	stats: StatCareer[];
}

/** Lifetime headline numbers across every campaign, assembled from the logs and cards segments. */
export interface ProfileSummary {
	/** Won, lost and unfinished. */
	campaignPlays: number;
	campaignWins: number;
	campaignsPlayed: number;
	/** The clear grid's denominator: every campaign of a tracked product. */
	campaignsTracked: number;
	campaignsCleared: number;
	/** A campaign cleared on two tiers counts in both. */
	campaignsClearedByDifficulty: Record<string, number>;
	achievementsEarned: number;
	achievementsTotal: number;
	/** Distinct investigators with a deck, reprints and parallels folded. */
	investigatorsPlayed: number;
	/** Distinct player cards the decks ran, reprints folded. */
	cardsPlayed: number;
	/** Standalone scenarios played inside campaigns. */
	standalonePlays: number;
}

/** Campaign list + calendar: cheap, rebuilt on any metadata edit. */
export interface MetaSegment {
	campaigns: ProfileCampaign[];
	/** The campaigns their Display in Profile setting keeps off the lists, without their titles:
	 *  their decks still name them as stripped names do. Not part of the payload. */
	unlisted: ProfileCampaign[];
	calendar: CalendarEntry[];
	/** Play id → its finish date, else its start date, for every campaign and standalone of the
	 *  subject, listed or not. */
	playDates: Record<string, number | null>;
}

/** Everything aggregated from the recorded logs and Extra inputs. */
export interface LogsSegment {
	/** The campaign (or standalone) id of each play a count can be behind; `Tally.plays` indexes it. */
	playIds: string[];
	/** Each play's difficulty, by the same index. */
	playDifficulties: string[];
	achievements: ProfileAchievementsData;
	clearGrid: ClearGridRow[];
	winLossRecord: WinLossRecord[];
	endings: CampaignEndings[];
	scenarios: CampaignScenarios[];
	/** The same from the campaign log alone, for Log-only mode: resolutions where the log names
	 *  them, no victory display. */
	scenariosFromLog: CampaignScenarios[];
	standaloneUsage: CampaignStandaloneUsage[];
	standalones: StandaloneArchiveStat[];
	/** Bespoke standalone pages' aggregates, by page key. */
	standaloneBespoke: StandaloneBlobs;
	/** The same two over Standalone Mode plays alone, for the `-standalone` pages; empty unless
	 *  `separateStandaloneMode` asks for them. */
	standaloneModeOnly: StandaloneArchiveStat[];
	standaloneModeOnlyBespoke: StandaloneBlobs;
	/** Seasons of Major League Arkham rounds played, empty unless the profile shows them. */
	majorLeagueArkham: MajorLeagueArkhamSeason[];
	/** Each campaign on the Calendar written on its campaign log sheet, by campaign id: slot id →
	 *  what is written there. Empty unless `showLogSheets`. */
	logSheets: Record<string, Record<string, SlotValue>>;
	/** Every campaign reward card, unlocked or not. */
	rewards: RewardUnlock[];
	/** The same from the campaign log alone, for Log-only mode: an Extra answer earns no reward, a
	 *  ticked achievement still does. */
	rewardsFromLog: RewardUnlock[];
	/** Bespoke campaign pages' aggregates, by campaign family. */
	campaignBespoke: BespokeBlobs;
	/** Joined with each campaign's roster at assembly. */
	specialInteractions: SpecialInteractionsPartial[];
	/** Campaign id → how the play ended; joined with the decks at assembly. */
	playOutcomes: Record<string, PlayOutcome>;
	/** Epic Campaign Mode runs, most experience first; empty unless `epicCampaignMode`. Each names its
	 *  players by code; joined with the subject's members at assembly. */
	epicCampaignRuns: (EpicCampaignRun & { owners: string[] })[];
	/** The general Ultimatums and Boons the campaigns were played with, most used first: the kinds
	 *  Compile Settings show, empty when neither. */
	ultimatumBoonUsage: UltimatumBoonUse[];
	/** Campaign family → its Refractions, used or not, with the campaigns that used each; empty when
	 *  Compile Settings hide them. */
	refractionUsage: Record<string, RefractionUse[]>;
}

/** An investigator's run through an Epic Campaign: the campaigns they were carried through. */
export interface EpicCampaignRun {
	/** The players who played the investigator in it, as indices into the subject's `members`;
	 *  absent on one person's profile. Each of them has played this run. */
	members?: number[];
	/** Canonical investigator code. */
	investigator: CardCode;
	/** Each campaign of the run, the first first. */
	campaigns: EpicCampaignRunStep[];
	/** The experience earned over every campaign of the run: how well the investigator did. */
	experience: number;
	/** How the last campaign took the investigator out; absent when they survived it. */
	end?: DeckEnd;
	/** When the run's last campaign finished; null when it has no finish date. */
	finishDate: number | null;
}

export interface EpicCampaignRunStep {
	campaignId: string;
	/** kohaku `Campaign` value. */
	campaignCode: string;
	difficulty: string;
	/** The experience earned in this campaign. */
	experience: number;
}

/** Everything read from the subject's decks — the expensive scan. */
export interface CardsSegment {
	/** Card code → number of deck chains that put it in play. */
	cardsInPlay: Record<CardCode, number>;
	/** Campaign id → investigator codes, for per-investigator joins at assembly. */
	investigatorsByCampaign: Record<string, CardCode[]>;
	/** Canonical card code → the one deck that used it; joined with its campaign at assembly. */
	usedOnceRaw: Record<CardCode, UsedOnceContext>;
	/** Specialist card code → canonical investigator → their decks that ran it. */
	specialistUsage: Record<CardCode, Record<CardCode, number>>;
	insightDecks: InsightDeck[];
	eligibilityInsights: Record<string, EligibilityInsight>;
	charismaTopDecks: DeckTopEntry[];
	relicTopDecks: DeckTopEntry[];
	customizableUsage: CustomizableUsage;
	multiClassAccess: MultiClassAccess;
	/** Every deck chain of the subject; joined with its campaign at assembly. */
	decks: DeckEntry[];
	/** Detached deck id → when it was played. A detached deck is its own play, so these join with the
	 *  campaigns' play dates at assembly. */
	freeDeckDates: Record<string, number | null>;
	/** Canonical card code → how the decks used it. */
	cardStats: Record<CardCode, CardStat>;
	investigatorDecks: InvestigatorDecks[];
	/** The same of the Standalone Archives' decks alone; empty on a profile that does not count
	 *  Standalone Mode apart. */
	standaloneModeCardStats: Record<CardCode, CardStat>;
	standaloneModeInvestigatorDecks: InvestigatorDecks[];
	/** Basic weaknesses drawn, most first. */
	weaknessDraws: (CardCount & { investigators: CardCode[] })[];
}

/** Everything a profile page renders. */
export interface ProfilePayload
	extends
		Omit<MetaSegment, 'playDates' | 'unlisted'>,
		Omit<LogsSegment, 'specialInteractions' | 'playOutcomes' | 'epicCampaignRuns'>,
		Omit<
			CardsSegment,
			| 'investigatorsByCampaign'
			| 'usedOnceRaw'
			| 'decks'
			| 'freeDeckDates'
			| 'investigatorDecks'
			| 'standaloneModeInvestigatorDecks'
		> {
	/** Epic Campaign Mode runs, most experience first; empty unless `epicCampaignMode`. */
	epicCampaignRuns: EpicCampaignRun[];
	subject: ProfileSubject;
	/** A player's solo play view: only their solo plays count. */
	soloView: boolean;
	summary: ProfileSummary;
	/** Every deck with its campaign and outcome, newest first. */
	deckHistory: DeckHistoryEntry[];
	/** One entry per investigator played, most decks first. */
	investigatorCareers: InvestigatorCareer[];
	/** The same from the Standalone Archives' decks alone; empty on a profile that does not count
	 *  Standalone Mode apart. */
	standaloneModeInvestigatorCareers: InvestigatorCareer[];
	deckCareer: DeckCareer;
	specialInteractions: CampaignSpecialInteractions[];
	usedOnce: UsedOnceMap;
	/** Set when the dates are cut down (`stripPayload`). With `month` or `year` a date field holds
	 *  the start of its month or year, to show only that much of; with `none` it holds its place in
	 *  the order of them all, 1 for the earliest, to sort by and never to show. */
	dateDetail?: Exclude<DateDetail, 'day'>;
	settings: ProfileSettings;
}
