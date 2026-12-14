import type { Scenario, StandaloneScenario } from '@5argon/arkham-kohaku';

/** Card class an MLA class challenge belongs to. */
export type MlaClass = 'guardian' | 'seeker' | 'rogue' | 'mystic' | 'survivor';

export type MlaStageId = 'round_robin' | 'elimination' | 'finals';

/**
 * How a metric turns what happened into points: `count × pointsEach`, with `count`
 * capped at `maxCount`, or at the number of investigators when `perInvestigator`.
 * A yes/no metric is `maxCount: 1`.
 */
export interface MlaMetric {
	/** Unique within its match. Shared ids (`victory`, `speed`, …) mean the same idea across matches. */
	id: string;
	kind: 'victory' | 'endurance' | 'speed' | 'objective' | 'secret' | 'class_challenge';
	pointsEach: number;
	maxCount?: number;
	perInvestigator?: boolean;
}

/** One scored scenario. The finals are two matches, one per Guardians of the Abyss scenario. */
export interface MlaMatch {
	/** `rr1`, `rr2`, `rr3`, `elimination`, `finals-1`, `finals-2`. */
	id: string;
	stage: MlaStageId;
	/** Order inside its stage, from 1. */
	number: number;
	scenario: Scenario | StandaloneScenario;
	/** XP each deck may spend. */
	xp: number;
	timeLimitMinutes?: number;
	metrics: MlaMetric[];
	/** Metric ids breaking a tied score, in order. Only where the organizer published them. */
	tiebreakers?: string[];
}

export interface MlaWeaknessRule {
	code: string;
	/** Match ids this weakness is used in. Missing: every match. */
	matches?: string[];
}

export interface MlaInvestigator {
	code: string;
	class: MlaClass;
	/** The fixed basic weakness this investigator plays with instead of a random one. */
	basicWeakness: MlaWeaknessRule[];
}

export interface MlaStage {
	id: MlaStageId;
	teams: number;
	advance?: number;
}

export interface MlaStandings {
	/** Team ids by round robin rank (the seeds for elimination). */
	roundRobin: string[];
	elimination: { teams: string[]; advance: string[]; decidedBy: string }[];
	/** Team ids by finals rank. */
	finals: string[];
	fourth?: string;
	champion: string;
}

export interface MlaSeasonDb {
	season: number;
	status: 'upcoming' | 'running' | 'finished';
	start: string;
	end: string;
	difficulty: 'easy' | 'standard' | 'hard' | 'expert';
	taboo: { arkhamdbCode: string; date: string };
	deckbuilding: {
		standaloneXpRules: boolean;
		basicWeaknessesPerInvestigator: number;
		fixedBasicWeakness: boolean;
	};
	investigators: MlaInvestigator[];
	/** Card text the organizer changed partway through, from `fromMatch` on. */
	cardChanges: { id: string; code: string; fromMatch: string }[];
	/** `overrides` replace a challenge's number in some matches; their `id` keys the text in {@link MlaSeasonEn}. */
	classChallenges: {
		class: MlaClass;
		resources?: number;
		overrides?: { id: string; matches: string[]; resources: number }[];
	}[];
	stages: MlaStage[];
	matches: MlaMatch[];
	standings?: MlaStandings;
	links: Record<string, string>;
}

/** English text for a season, keyed by the ids in {@link MlaSeasonDb}. */
export interface MlaSeasonEn {
	name: string;
	short: string;
	summary: string;
	taboo: string;
	rules: string[];
	cardChanges: Record<string, string>;
	/** By class, `once`, and the id of each override. */
	classChallenges: Record<string, string>;
	stages: Record<MlaStageId, { name: string; description: string }>;
	matches: Record<
		string,
		{ name: string; metrics: Record<string, { name: string; description: string; secretName?: string }> }
	>;
	standings: Record<string, string>;
	prizes?: string;
}

export interface MlaPoolCard {
	code: string;
	/** Copies the pool offers (the deck limit, 3 for Myriad and signatures like Beguile). */
	quantity: number;
}

/** The season's card pool, as ArkhamSealed exports it: investigators, their signatures and the fixed weaknesses included. */
export interface MlaPool {
	source: string;
	cards: MlaPoolCard[];
}

export interface MlaPlayer {
	id: string;
	name: string;
	/** Their picture on the league's Teams page (a URL on the league's site). */
	avatar?: string;
	links?: string[];
}

export interface MlaTeam {
	id: string;
	/** Name without the "Team" the site writes before every team. */
	name: string;
	links?: string[];
	players: MlaPlayer[];
}

/** A team's score in one match, as the organizer published it. */
export interface MlaResult {
	match: string;
	team: string;
	/** Scheduled stream start with its offset. */
	scheduledAt: string;
	/** YouTube video id of the match. The two finals matches can share one video. */
	video: string;
	recap: string;
	players: { player: string; investigator: string | null }[];
	/** Metric id to points (not counts). */
	points: Record<string, number>;
	penalties?: { points: number; reason: string }[];
	/** The official total: the standings page where it has one, otherwise the recap. */
	total: number;
	/** Metric ids whose points the recap hid ("?/1") and that were worked out from the standings. */
	inferred?: string[];
	/** Known disagreement in the published numbers. */
	issue?: string;
}

/** A deck as shown in the match's deck showcase. */
export interface MlaDeck {
	match: string;
	team: string;
	player: string;
	investigator: string;
	/** Card code to count, signatures and weaknesses included, like an ArkhamDB deck's `slots`. */
	slots: Record<string, number>;
	/** Where the showcase is in the video, in seconds. */
	source: { video: string; from: number; to: number };
	/** `checked`: deck size, category totals on screen and XP all agree. `review`: something did not. */
	status: 'checked' | 'review';
	problems?: string[];
	/** What a person corrected after looking at the frames, when the automatic reading failed a check. */
	corrected?: string[];
}

export interface MlaSeason {
	db: MlaSeasonDb;
	en: MlaSeasonEn;
	pool: MlaPool;
	teams: MlaTeam[];
	results: MlaResult[];
	decks: MlaDeck[];
}
