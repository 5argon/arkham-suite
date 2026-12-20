/** `Logic*` types are of `logic.json`, `En*` of `en.json`. Both use the same ids. */

export type NodeId = string; // a map location, e.g. `yborCity`
export type FileCode = string; // a campaign file, e.g. `5-A`, `Foundation`, `59-Z`
export type KeyId = string; // a campaign Key, e.g. `eyeOfRavens`
export type CharacterId = string; // a Coterie member / NPC, e.g. `thorne`; or the sentinel `investigator`
export type BearerId = CharacterId; // who bears a Key (`investigator` = the cell's chosen investigator)
export type LogId = string; // a campaign-log entry id, e.g. `log.notSeenRedGlovedMan`
export type AchievementId = string; // e.g. `ach.cluedIn`
export type DecisionId = string; // e.g. `RR.resolution`
export type OptionId = string; // e.g. `RR.R1`
export type MarkerSymbol = string;
export type Locale = 'en';

// --- logic.json ---

export type DecisionType =
	| 'pre_scenario'
	| 'interlude_directive'
	| 'scenario_interlude'
	| 'resolution'
	| 'conditional_outcome'
	| 'scenario_version'
	| 'time_scaling'
	| 'vote_outcome';

export type FileKind =
	| 'prologue'
	| 'scenario'
	| 'interlude'
	| 'location'
	| 'finale'
	| 'epilogue'
	| 'status_reports';

export type MarkerType = 'scenario' | 'locked' | 'sideStory' | 'secret';

export type Vote = 'yea' | 'nay' | 'abstain' | 'silent';

export type Effect =
	| { type: 'record' | 'crossOff'; entryId: LogId }
	| { type: 'tally'; entryId: LogId; delta: number }
	| { type: 'key'; keyId: KeyId; bearer: BearerId }
	| { type: 'token'; token: 'tablet' | 'elderThing' | 'cultist'; delta: number }
	| { type: 'trust' }
	| { type: 'deception' }
	| { type: 'time'; delta: number }
	| { type: 'xp'; scope?: 'each' | 'lead'; amount?: number; victoryDisplay?: boolean; variable?: boolean; amountRef?: string }
	| { type: 'trauma'; scope?: string; physical?: number; mental?: number; amount?: number; kind?: string }
	| { type: 'storyAsset'; asset: string; action: 'add' | 'remove'; deckFree?: boolean }
	| { type: 'statusMarker'; symbol: MarkerSymbol; offsetFromNow: number }
	| { type: 'unlock'; locationIds: NodeId[]; fileCode?: FileCode }
	| { type: 'card'; card: string; action: string; scope?: string; weakness?: boolean }
	| { type: 'chaosTokenAdjust'; delta: number; choose?: unknown }
	| { type: 'campaign'; result: 'win' | 'lose' }
	| { type: 'note'; textRef: string }
	/**
	 * Lets the cell stop here again, with `afterScenario` only once it has played another scenario.
	 */
	| { type: 'allowRevisit'; afterScenario: boolean };

export interface NumBound {
	lt?: number;
	lte?: number;
	gt?: number;
	gte?: number;
	min?: number;
	max?: number;
	eq?: number;
}

/** When a branch or a vote row applies. `null` is always. */
export interface Condition {
	recorded?: LogId;
	notRecorded?: LogId;
	time?: NumBound;
	timeSinceMarker?: NumBound & { symbol: MarkerSymbol };
	timeMarkerReached?: MarkerSymbol;
	countRecorded?: NumBound & { anyOf: LogId[] };
	tally?: NumBound & { entry: LogId };
	tallyCompare?: { left: LogId; op: string; right: LogId };
	visited?: FileCode;
	notVisited?: FileCode;
	voteTally?: 'yeaWinsOrTie' | 'nayWins';
	votedNay?: CharacterId[];
	eerilySilentCount?: NumBound;
	noResolution?: boolean;
	allDefeated?: boolean;
	perDefeatedInvestigator?: boolean;
	atOtherCity?: NodeId;
	random?: boolean;
	scenarioState?: string;
	/** An option picked earlier in the plan. */
	choseOption?: OptionId;
	notChoseOption?: OptionId;
	default?: boolean;
	all?: Condition[];
	any?: Condition[];
	not?: Condition;
}

export interface VoteRow {
	when: Condition | null;
	votes: Record<CharacterId, Vote>;
	/** A coin flip, or a forced vote. */
	note?: string;
}

export type PlayOutcome = 'win' | 'partial' | 'loss' | 'noResolution';

export interface LogicOption {
	id: OptionId;
	selectable: boolean;
	effects: Effect[];
	conditionLogic: Condition | null;
	/** For `COTK.memberVotes`: the first row that holds sets the votes. */
	voteTable?: VoteRow[];
	/** The versions that can reach it. Absent for any. */
	reachableInVersions?: OptionId[];
	/** All investigators resigned or were defeated. */
	isNoResolution?: boolean;
	/** What the plan must have for it to be reachable. */
	requires?: Condition | null;
	/** How the table has to play for it. A plan can't tell. */
	playOutcome?: PlayOutcome;
}

export interface LogicDecision {
	decisionId: DecisionId;
	decisionType: DecisionType;
	/** Picked by the player, not by the game. */
	selectable: boolean;
	options: LogicOption[];
	/** The version limits the resolutions, by their `reachableInVersions`. */
	gatesResolutions?: boolean;
	gatingSource?: string;
	/** Skipped unless this holds after the earlier decisions. */
	appliesIf?: Condition;
}

export interface LogicFile {
	fileCode: FileCode;
	mapCode: string | null;
	kind: FileKind;
	keyAtStakeId?: KeyId;
	decisions: LogicDecision[];
	locationIds: NodeId[];
}

export interface XY {
	x: number;
	y: number;
}

export interface LogicLocation {
	fileCodes: FileCode[];
	position: XY;
	markerType: MarkerType;
	connections: NodeId[];
}

export interface TimeMarker {
	symbol: MarkerSymbol;
	id: string;
	hasReport: boolean;
	reportOptionId: string | null;
	unlocksFinale?: boolean;
	forcesFinale?: boolean;
	timerOnly?: boolean;
	/** Absent: written on the track during play. */
	box?: number;
}

export interface SideStoryProduct {
	id: string;
	timeCost: number;
}

export interface SideStory {
	id: string;
	locationId: NodeId;
	grantsKeyId?: KeyId;
	bearer?: BearerId;
	products: SideStoryProduct[];
}

export interface WrapEdge {
	west: NodeId;
	east: NodeId;
	westSeam: XY;
	eastSeam: XY;
}

export interface Routing {
	curve: { type: string; k: number; sign: number; samplesHint?: number };
	edgeOverrides: Record<string, { sign?: number; k?: number }>;
	wrap: { bowUpK: number };
	warp: { timeCost: number; [k: string]: unknown };
	[k: string]: unknown;
}

export interface CampaignLogEntry {
	id: LogId;
	type?: 'tally';
}

export type AchievementDetect =
	| { kind: 'visitFile'; fileCode: FileCode; maxEntryTime?: number; inSession?: boolean }
	| { kind: 'resolution'; fileCode: FileCode; optionId: OptionId; inSession?: boolean }
	| { kind: 'version'; fileCode: FileCode; optionId: OptionId; inSession?: boolean }
	| { kind: 'finaleJudgment'; judgmentId: OptionId; inSession?: boolean }
	| { kind: 'timeCap'; maxTime: number }
	| { kind: 'chaos'; token: 'tablet' | 'elderThing'; count: number; inSession?: boolean }
	| { kind: 'epilogue'; optionId: OptionId }
	| { kind: 'visitLocations'; locationIds: NodeId[] }
	| { kind: 'allKeys' }
	| { kind: 'difficulty'; difficulty: string }
	| { kind: 'tableFeat' };

export interface AchievementEntry {
	id: AchievementId;
	detect: AchievementDetect;
	/** `false`: not something one plan can aim for. */
	planning?: boolean;
}

export interface EpilogueTally {
	foundationTrust: LogId[];
	cellDeception: LogId[];
}

export interface MapImage {
	width: number;
	height: number;
}

export interface LogicDatabase {
	files: LogicFile[];
	campaignLog: CampaignLogEntry[];
	achievements: AchievementEntry[];
	epilogueTally: EpilogueTally;
	/** The first judgment whose condition holds is the finale's. */
	judgmentOrder: OptionId[];
	locations: Record<NodeId, LogicLocation>;
	timeMarkers: TimeMarker[];
	timeTrack: { boxes: number };
	mapImage: MapImage;
	sideStories: SideStory[];
	routing: Routing;
	wrapEdges: WrapEdge[];
}

// --- en.json ---

export interface EnOption {
	dropdownText: string;
	fullText: string;
	/** The option's `conditionLogic` in words. */
	condition: string | null;
}

export interface EnDecision {
	label: string;
	prompt: string;
	options: Record<OptionId, EnOption>;
}

export interface EnFile {
	title: string;
	location: string;
	note?: string;
	decisions: Record<DecisionId, EnDecision>;
}

export interface EnLocale {
	files: Record<FileCode, EnFile>;
	campaignLog: Record<LogId, string>;
	achievements: Record<AchievementId, { name: string; description: string }>;
	effectText: Record<string, string>;
	keys: Record<KeyId, string>;
	characters: Record<CharacterId, string>;
	locations: Record<NodeId, string>;
	timeMarkers: Record<string, string>;
	sideStoryProducts: Record<string, string>;
}

// --- campaign state ---

export interface CampaignState {
	location: NodeId;
	/** Of 35. */
	timePassed: number;
	/** `${fileCode}@${location}`. */
	visitedStops: ReadonlySet<string>;
	visitedFiles: ReadonlySet<FileCode>;
	recorded: ReadonlySet<LogId>;
	tallies: ReadonlyMap<LogId, number>;
	keys: ReadonlyMap<KeyId, BearerId>;
	assets: ReadonlySet<string>;
	/** Tablet and Elder Thing stop at 4. */
	tablet: number;
	elderThing: number;
	cultist: number;
	xpBonus: number;
	hasTicket: boolean;
	unlocked: ReadonlySet<NodeId>;
	/** Written markers and their boxes. */
	markers: ReadonlyMap<MarkerSymbol, number>;
	/** Board outcomes the player stated. */
	boardStates: ReadonlySet<string>;
	chosenOptions: ReadonlySet<OptionId>;
}

// --- messages ---

/** A message by its Paraglide id, for `resolveLocalized`. */
export interface LocalizedString {
	id: string;
	params: Record<string, string | number>;
}

/**
 * `guaranteed`: the plan earns it. `in_session`: the plan sets it up, the rest is up to the table.
 */
export interface EarnedAchievement {
	id: AchievementId;
	label: LocalizedString;
	status: 'guaranteed' | 'in_session';
}
