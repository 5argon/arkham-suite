/**
 * Per-version stats for scenarios played in several versions. How a play's version is identified is
 * the only campaign-specific part, declared once per scenario in {@link VERSION_AXES}.
 */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { narrowedVerdict } from '../records/log-resolutions';
import { playScenarioVerdict } from '../outcomes/clear-status';
import { familyScenarioMeta } from '../records/campaign-family';
import { difficultyOf, readPlay } from '../records/play';
import { highscoreTieOrder } from '../utils/difficulty';
import { ALL_DIFFICULTIES } from '../profile/profile-settings';
import type { CampaignScenarios } from './scenario-stats';
import { scenarioMetaOf, scenarioVerdicts, type ResolutionVerdict } from '../utils/scenario-meta';
import { bumpTally, emptyTally, ensureTally, type Tally } from '../utils/tally';
import {
	arrivalDoomFromRecord,
	hasturVersionFromRecord,
	echoesPlayerCountFromRecord,
	oathVersionFromRecord,
	pallidVersionFromRecord,
	phantomVersionFromRecord
} from '../campaigns/ptc';
import { ascendingHillVersionFromRecord, openerPositionFromRecord } from '../campaigns/dwl';
import { FHV_FATE_VERSIONS, fateVersionFromRecord } from '../campaigns/fhv';
import { pathWindsFromRecord, unionCosmosVersionFromRecord } from '../campaigns/tcu';
import { TDC_DIVE_SITES, tdcDirectionFromRecord } from '../campaigns/tdc';
import {
	scenarioReference,
	TSK_VARIANT_SCENARIOS,
	tskRecordedVariant
} from '../campaigns/tsk/solver';

/** A version's stats; the widget supplies its display label. */
export interface VersionStat {
	value: string;
	kind: 'version' | 'tier';
	plays: Tally;
	succeed: Tally | null;
	failed: Tally | null;
	/** Resolution → times reached; only reached resolutions appear. */
	tallies: Record<string, Tally>;
	/** Highest reward recorded; null when none was. */
	best: number | null;
	bestByDifficulty: Record<string, number>;
	/** The campaign that recorded `best`; on a tie the harder difficulty, then the earlier play. */
	bestCampaignId: string | null;
}

/** A `VersionBreakdown` row. */
export interface VersionRow {
	id: string;
	label: string;
	/** An uppercase tag before the label. */
	badge?: string;
	/** A text colour class for the label. */
	accent?: string;
	plays?: Tally | null;
	succeed?: Tally | null;
	failed?: Tally | null;
	/** Leaves the Succeed / Failed cells blank instead of a dash. */
	noOutcome?: boolean;
	resolutionIds?: string[];
	reached?: ReadonlySet<string>;
	tallies?: Record<string, Tally> | null;
	verdicts?: Record<string, ResolutionVerdict> | null;
	vpBest?: number | null;
	vpByDifficulty?: Record<string, number>;
	/** The campaign that recorded `vpBest`. */
	vpCampaignId?: string | null;
}

export interface ScenarioVersions {
	stats: VersionStat[];
	hasPlays: boolean;
}

export function scenarioVersions(
	scenarios: CampaignScenarios | null | undefined,
	scenarioId: string
): ScenarioVersions {
	const stats = scenarios?.scenarios.find((s) => s.scenario === scenarioId)?.versions ?? [];
	return { stats, hasPlays: stats.some((v) => v.plays.total > 0) };
}

export function toVersionRow(
	vs: VersionStat,
	opts: {
		label: string;
		accent?: string;
		badge?: string;
		resolutionIds?: string[];
		verdicts?: Record<string, ResolutionVerdict> | null;
	}
): VersionRow {
	return {
		id: vs.value,
		label: opts.label,
		badge: opts.badge,
		accent: opts.accent,
		plays: vs.plays,
		succeed: vs.succeed,
		failed: vs.failed,
		resolutionIds: opts.resolutionIds,
		reached: new Set(Object.keys(vs.tallies)),
		tallies: vs.tallies,
		verdicts: opts.verdicts ?? null,
		vpBest: vs.best,
		vpByDifficulty: vs.bestByDifficulty,
		vpCampaignId: vs.bestCampaignId
	};
}

export interface VersionAxis {
	/** Version values in book order; each gets a row even at 0 plays. */
	order: string[] | ((log: CampaignLog) => string[]);
	/** Numeric values outside `order` also get rows, after it in ascending order. */
	open?: boolean;
	/** The version a play faced; null skips the play. */
	classify: (rec: CampaignRecord) => string | null;
	kind?: 'version' | 'tier';
	/** The version can be read from the campaign log alone, so the table survives log-only mode. */
	versionFromLog: boolean;
}

/** An axis read from an Extra choice, ordered by the choice's options. */
function choiceAxis(scenarioId: string, choiceId: string): VersionAxis {
	const key = `${scenarioId}.${choiceId}`;
	return {
		order: (log) =>
			scenarioMetaOf(log, scenarioId)?.choices?.find((c) => c.id === choiceId)?.options ?? [],
		classify: (rec) => rec.scenarioChoices?.[key] ?? null,
		versionFromLog: false
	};
}

/** A TSK scenario's version or time-tier axis over the solver's options. */
function tskAxis(scenarioId: string, kind: 'version' | 'tier'): VersionAxis {
	const tierKind = kind === 'version' ? 'version' : 'level';
	return {
		kind,
		order: () =>
			(kind === 'version'
				? scenarioReference(scenarioId)?.versions
				: scenarioReference(scenarioId)?.levels
			)?.map((o) => o.id) ?? [],
		classify: (rec) => tskRecordedVariant(rec, scenarioId, tierKind),
		versionFromLog: false
	};
}

/** Children of Blood's player-count rows, each with the counts it holds: 3 or 4 investigators bring
 *  more encounter sets (and the afflicted choice), 1 or 2 none. */
export const COB_PLAYER_GROUPS: { id: string; counts: number[] }[] = [
	{ id: 'p1-2', counts: [1, 2] },
	{ id: 'p3-4', counts: [3, 4] }
];

/** Rows by the play's difficulty, every difficulty in order. */
const COB_DIFFICULTY_AXIS: VersionAxis = {
	order: [...ALL_DIFFICULTIES],
	classify: (rec) => difficultyOf(rec),
	versionFromLog: true
};

/** Rows by how many investigators played, 1–2 or 3–4: the play's decks, else its player count. */
const COB_PLAYERS_AXIS: VersionAxis = {
	order: COB_PLAYER_GROUPS.map((g) => g.id),
	classify: (rec) => {
		const n = rec.investigators?.length || rec.playerCount || 0;
		return COB_PLAYER_GROUPS.find((g) => g.counts.includes(n))?.id ?? null;
	},
	versionFromLog: true
};

/** Whether every version axis of a scenario can be read from the campaign log alone. */
export function versionFromLog(scenarioId: string): boolean {
	const axis = VERSION_AXES[scenarioId];
	if (!axis) return false;
	return (Array.isArray(axis) ? axis : [axis]).every((a) => a.versionFromLog);
}

/** Scenario id → how a play's version is identified. */
export const VERSION_AXES: Record<string, VersionAxis | VersionAxis[]> = {
	city_of_the_elder_things: choiceAxis('city_of_the_elder_things', 'city_version'),
	// PtC: the Act 2 version (Extra, else worked out from the log) and the setup doom from the
	// Stranger marks on arrival.
	dim_carcosa: [
		{ ...choiceAxis('dim_carcosa', 'hastur_version'), classify: hasturVersionFromRecord },
		{ order: ['3', '2', '1', '0'], classify: arrivalDoomFromRecord, versionFromLog: false }
	],
	// PtC scenarios reached are known from their (Extra) resolutions, so none is log-only-safe.
	echoes_of_the_past: {
		order: [],
		open: true,
		classify: echoesPlayerCountFromRecord,
		versionFromLog: false
	},
	a_phantom_of_truth: {
		order: ['I', 'II'],
		classify: phantomVersionFromRecord,
		versionFromLog: false
	},
	the_pallid_mask: {
		order: ['conviction', 'doubt'],
		classify: pallidVersionFromRecord,
		versionFromLog: false
	},
	the_unspeakable_oath: {
		order: ['I', 'II'],
		classify: oathVersionFromRecord,
		versionFromLog: false
	},
	union_and_disillusion: {
		order: ['I', 'II', 'III', 'IV'],
		classify: unionCosmosVersionFromRecord,
		versionFromLog: true
	},
	before_the_black_throne: {
		order: [],
		open: true,
		classify: pathWindsFromRecord,
		versionFromLog: false
	},
	where_doom_awaits: {
		order: ['v1', 'v2', 'v3'],
		classify: ascendingHillVersionFromRecord,
		versionFromLog: true
	},
	fate_of_the_vale: {
		order: FHV_FATE_VERSIONS.map((v) => v.id),
		classify: fateVersionFromRecord,
		versionFromLog: true
	},
	// The second opener is faced by stronger investigators, so each is split by position.
	extracurricular_activity: {
		order: ['first', 'second'],
		classify: (rec) => openerPositionFromRecord(rec, 'extracurricular_activity'),
		versionFromLog: true
	},
	the_house_always_wins: {
		order: ['first', 'second'],
		classify: (rec) => openerPositionFromRecord(rec, 'the_house_always_wins'),
		versionFromLog: true
	},
	// CoB: Easy, Standard and Hard bring different cards and 3 or 4 investigators bring more
	// encounter sets, so each scenario is split by both; New Horizons also by its day or night search.
	river_of_blood: [COB_DIFFICULTY_AXIS, COB_PLAYERS_AXIS],
	new_horizons: [choiceAxis('new_horizons', 'choose_setup'), COB_DIFFICULTY_AXIS, COB_PLAYERS_AXIS],
	blood_money: [COB_DIFFICULTY_AXIS, COB_PLAYERS_AXIS],
	// TDC: each dive site split by the way the expedition headed.
	...Object.fromEntries(
		TDC_DIVE_SITES.map((s) => [
			s,
			{ order: ['west', 'east'], classify: tdcDirectionFromRecord, versionFromLog: true }
		])
	),
	// TSK: version rows, then time-tier rows.
	...Object.fromEntries(
		TSK_VARIANT_SCENARIOS.map((s) => [s, [tskAxis(s, 'version'), tskAxis(s, 'tier')]])
	)
};

/** Bucket the family's plays of one scenario by version. A Return-to play merged into the family
 *  is read with its original's scenario ids, and its extra resolutions keep their verdicts. */
export function buildVersionStats(
	records: CampaignRecord[],
	scenarioId: string,
	axis: VersionAxis | VersionAxis[],
	log: CampaignLog
): VersionStat[] {
	if (Array.isArray(axis))
		return axis.flatMap((a) => buildVersionStats(records, scenarioId, a, log));
	const order = typeof axis.order === 'function' ? axis.order(log) : axis.order;
	if (!order.length && !axis.open) return [];
	const kind = axis.kind ?? 'version';
	const outcomes = scenarioVerdicts(
		familyScenarioMeta(log.db.code, true).find((m) => m.id === scenarioId)
	);
	const blank = (value: string): VersionStat => ({
		value,
		kind,
		plays: emptyTally(),
		succeed: null,
		failed: null,
		tallies: {},
		best: null,
		bestByDifficulty: {},
		bestCampaignId: null
	});
	const plays = new Map(
		records.map((r) => [r.campaignId, { difficulty: difficultyOf(r), date: r.finishDate ?? null }])
	);
	/** The difficulty and date of the play that set a version's best. */
	const bestPlay = (s: VersionStat) =>
		plays.get(s.bestCampaignId ?? undefined) ?? { difficulty: '', date: null };
	const byValue = new Map<string, VersionStat>(order.map((value) => [value, blank(value)]));
	for (const rec of records) {
		const v = axis.classify(rec);
		if (v == null) continue;
		let s = byValue.get(v);
		if (!s && axis.open) byValue.set(v, (s = blank(v)));
		if (!s) continue;
		const play = readPlay(rec);
		const tier = play.difficulty;
		const who = { difficulty: tier, rec };
		bumpTally(s.plays, who);
		const resolution = play.resolution(scenarioId);
		if (resolution) bumpTally(ensureTally(s.tallies, resolution), who);
		const verdict = resolution
			? playScenarioVerdict(rec, scenarioId, resolution, outcomes)
			: narrowedVerdict(rec, scenarioId, outcomes);
		if (verdict === 'win') bumpTally((s.succeed ??= emptyTally()), who);
		else if (verdict === 'loss') bumpTally((s.failed ??= emptyTally()), who);
		const xp = play.xp(scenarioId);
		if (typeof xp === 'number') {
			const date = rec.finishDate ?? null;
			const holds =
				s.best === null ||
				xp > s.best ||
				(xp === s.best && highscoreTieOrder({ difficulty: tier, date }, bestPlay(s)) < 0);
			if (holds) s.bestCampaignId = rec.campaignId ?? null;
			s.best = s.best === null ? xp : Math.max(s.best, xp);
			s.bestByDifficulty[tier] = Math.max(s.bestByDifficulty[tier] ?? xp, xp);
		}
	}
	const extra = [...byValue.keys()]
		.filter((v) => !order.includes(v))
		.sort((a, b) => Number(a) - Number(b));
	return [...order, ...extra].map((value) => byValue.get(value)!);
}
