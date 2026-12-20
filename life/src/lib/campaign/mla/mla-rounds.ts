/**
 * Major League Arkham seasons as life archives and shows them: each round's scenario, the
 * catalogue a Standalone Archive loads for it, its box and its scoring metrics. Only a finished
 * season is offered, so every round is played with its final rules.
 */
import {
	type Campaign,
	campaignToProductMap,
	chapterOneCampaigns,
	chapterTwoSmallCampaigns,
	type Product,
	productToStandaloneScenarios,
	StandaloneScenario
} from '@5argon/arkham-kohaku';
import { getCampaignLog, standaloneScenarios, standaloneSetup } from '@5argon/arkham-campaign-data';
import {
	type MlaMatch,
	type MlaMetric,
	type MlaSeason,
	type MlaStageId,
	mlaDecks,
	mlaResults,
	mlaSeason,
	mlaSeasons
} from '@5argon/arkham-mla';
import * as m from '$lib/paraglide/messages.js';
import { campaignPlayableScenarios } from '$lib/campaign/utils/standalone-scenarios';
import type { MajorLeagueArkhamPlay, MajorLeagueArkhamPlayer } from './major-league-arkham';
import tabooData from '$lib/data/taboos.json';

/** The league's own site, and the channel of PlayingBoardGames, who run it. */
export const MLA_LINKS = {
	site: 'https://majorleaguearkham.com/',
	channel: 'https://www.youtube.com/PlayingBoardGames'
} as const;

/** MLA teams are two investigators. */
export const MLA_TEAM_SIZE = 2;

export function mlaFinishedSeasons(): MlaSeason[] {
	return mlaSeasons().filter((s) => s.db.status === 'finished');
}

/** `S1`. */
export function mlaSeasonShort(season: number): string {
	return mlaSeason(season)?.en.short ?? `S${season}`;
}

/** URL handle of a season's profile page, `s1`. */
export function mlaSeasonSlug(season: number): string {
	return `s${season}`;
}

export function mlaSeasonFromSlug(slug: string): number | null {
	const found = /^s(\d+)$/.exec(slug);
	return found ? Number(found[1]) : null;
}

export interface MlaRound {
	season: number;
	match: string;
	stage: MlaStageId;
	/** "Round Robin Match 1". */
	name: string;
	scenario: string;
	scenarioName: string;
	/** What a Standalone Archive of this round loads. */
	source: 'pack' | 'campaign';
	campaignCode: string;
	product: Product | null;
}

const STANDALONE_IDS = new Set<string>(Object.values(StandaloneScenario));
const HOST_CAMPAIGNS: Campaign[] = [...chapterOneCampaigns, ...chapterTwoSmallCampaigns];

function hostOf(
	scenario: string
): Pick<MlaRound, 'scenarioName' | 'source' | 'campaignCode' | 'product'> | null {
	if (STANDALONE_IDS.has(scenario)) {
		const entry = standaloneScenarios().find((s) => s.scenario === scenario);
		const product = (
			Object.entries(productToStandaloneScenarios) as [Product, StandaloneScenario[]][]
		).find(([, list]) => list.includes(scenario as StandaloneScenario))?.[0];
		return {
			scenarioName: entry?.name ?? scenario,
			source: 'pack',
			campaignCode: entry?.code ?? 'side',
			product: product ?? null
		};
	}
	for (const campaign of HOST_CAMPAIGNS) {
		const option = campaignPlayableScenarios(campaign).find((o) => o.scenario === scenario);
		if (option)
			return {
				scenarioName: option.name,
				source: 'campaign',
				campaignCode: campaign,
				product: campaignToProductMap[campaign] ?? null
			};
	}
	return null;
}

function roundOf(season: MlaSeason, match: MlaMatch): MlaRound | null {
	const host = hostOf(match.scenario);
	if (!host) return null;
	return {
		season: season.db.season,
		match: match.id,
		stage: match.stage,
		name: season.en.matches[match.id]?.name ?? match.id,
		scenario: match.scenario,
		...host
	};
}

export function mlaRound(season: number, match: string): MlaRound | null {
	const s = mlaSeason(season);
	const m = s?.db.matches.find((x) => x.id === match);
	return s && m ? roundOf(s, m) : null;
}

export interface MlaStageRounds {
	id: MlaStageId;
	name: string;
	rounds: MlaRound[];
}

/** A season's rounds under their stages, in play order. */
export function mlaStageRounds(season: number): MlaStageRounds[] {
	const s = mlaSeason(season);
	if (!s) return [];
	return s.db.stages.map((stage) => ({
		id: stage.id,
		name: s.en.stages[stage.id]?.name ?? stage.id,
		rounds: s.db.matches.filter((m) => m.stage === stage.id).flatMap((m) => roundOf(s, m) ?? [])
	}));
}

export interface MlaMetricInfo {
	id: string;
	kind: MlaMetric['kind'];
	/** "Secret: Sticky Fingers" for a secret objective. */
	name: string;
	description: string;
	/** Points for each thing counted; negative for a penalty (Taken). */
	pointsEach: number;
	/** Most things it counts for a team, null when uncapped (Victory Points, The Depths). 1 is a
	 *  yes or no. */
	maxCount: number | null;
}

/** A round's scoring metrics in the order the rules list them. */
export function mlaMetrics(season: number, match: string): MlaMetricInfo[] {
	const s = mlaSeason(season);
	const m = s?.db.matches.find((x) => x.id === match);
	if (!s || !m) return [];
	const text = s.en.matches[match]?.metrics ?? {};
	return m.metrics.map((metric) => {
		const t = text[metric.id];
		const name = t?.name ?? metric.id;
		return {
			id: metric.id,
			kind: metric.kind,
			name: t?.secretName ? `${name}: ${t.secretName}` : name,
			description: t?.description ?? '',
			pointsEach: metric.pointsEach,
			maxCount: metric.maxCount ?? (metric.perInvestigator ? MLA_TEAM_SIZE : null)
		};
	});
}

/** The most points a metric gives, null when uncapped. 0 for a penalty. */
export function mlaMetricBest(metric: MlaMetricInfo): number | null {
	return metric.maxCount === null ? null : Math.max(metric.maxCount * metric.pointsEach, 0);
}

/** What was counted for a metric, from its points. */
export function mlaMetricCount(metric: MlaMetricInfo, points: number | undefined): number {
	return points ? Math.round(points / metric.pointsEach) : 0;
}

export interface MlaLeagueBest {
	/** The best published team total, null before any. */
	total: number | null;
	/** The most points a team got for each metric, by metric id. */
	metrics: Record<string, number>;
}

/** The league teams' best published scores in a round. */
export function mlaLeagueBest(season: number, match: string): MlaLeagueBest {
	const results = mlaResults(season, match);
	const metrics: Record<string, number> = {};
	for (const r of results)
		for (const [id, points] of Object.entries(r.points))
			metrics[id] = Math.max(metrics[id] ?? -Infinity, points);
	return { total: results[0]?.total ?? null, metrics };
}

/** One seat of a team in a round's ranking: the profile's player, or a league competitor with
 *  their picture on the league's site. */
export type MlaSeatPlayer = MajorLeagueArkhamPlayer & { avatarUrl?: string };

/** One line of a round's ranking: a league team's ghost score, or the profile's best MLA run. */
export interface MlaGhostRankingRow {
	/** The team id, or `mine` for the profile's run. */
	key: string;
	/** 1 + the lines that scored more, so a tie shares its place. */
	place: number;
	/** The team's name, without the "Team" the league writes before it; the profile's for its run. */
	team: string;
	score: number;
	/** 1P then 2P. */
	players: [MlaSeatPlayer, MlaSeatPlayer];
	mine: boolean;
}

/**
 * The ghosts of a round and the profile's best MLA run, best first. A run that ties a ghost goes
 * before it, at the same place, as its place among the ghosts counts only the ghosts that scored
 * more.
 */
export function mlaGhostRanking(
	season: number,
	match: string,
	mine: { team: string; play: MajorLeagueArkhamPlay } | null
): MlaGhostRankingRow[] {
	const info = mlaSeason(season);
	const teams = new Map((info?.teams ?? []).map((t) => [t.id, t]));
	const decks = mlaDecks(season, match);
	// The league played every deck on the season's taboo list.
	const tabooId =
		(tabooData as { id?: number; code: string }[]).find(
			(t) => t.code === info?.db.taboo.arkhamdbCode
		)?.id ?? null;
	const ghosts = mlaResults(season, match).flatMap((r): Omit<MlaGhostRankingRow, 'place'>[] => {
		const team = teams.get(r.team);
		const [a, b] = r.players.map((p): MlaSeatPlayer => {
			const player = team?.players.find((x) => x.id === p.player);
			const deck = decks.find((d) => d.team === r.team && d.player === p.player);
			return {
				name: player?.name ?? p.player,
				investigator: p.investigator ?? '',
				avatarUrl: player?.avatar,
				...(deck
					? {
							deck: {
								name: null,
								description: '',
								slots: deck.slots,
								sideSlots: {},
								ignoreDeckLimitSlots: {},
								meta: '',
								tabooId
							}
						}
					: {})
			};
		});
		return a && b && team
			? [{ key: team.id, team: team.name, score: r.total, players: [a, b], mine: false }]
			: [];
	});
	const lines = [
		...(mine
			? [
					{
						key: 'mine',
						team: mine.team,
						score: mine.play.score,
						players: mine.play.players,
						mine: true
					}
				]
			: []),
		...ghosts
	].sort((a, b) => b.score - a.score);
	return lines.map((line) => ({
		...line,
		place: 1 + lines.filter((other) => other.score > line.score).length
	}));
}

/** A new MLA run's title: "MLA Season 1 - Round Robin Match 3". */
export function mlaRunTitle(round: MlaRound): string {
	return m.archive_mla_run_title({ season: round.season, round: round.name });
}

/** "Season 1". */
export function mlaSeasonName(season: number): string {
	return m.archive_mla_season({ number: season });
}

/**
 * The chaos bag a round is played with: its scenario's Standalone Mode bag at the season's
 * difficulty, or the campaign's starting bag of that difficulty where campaign-data has no
 * Standalone Mode bag for the scenario.
 */
export function mlaChaosBag(round: MlaRound): Record<string, number> | null {
	const difficulty = mlaSeason(round.season)?.db.difficulty ?? 'standard';
	return (
		standaloneSetup(round.campaignCode, round.scenario)?.chaosBag?.[difficulty] ??
		getCampaignLog(round.campaignCode)?.db.startingChaosBag?.[difficulty] ??
		null
	);
}

/** The investigators a season allows, in the order the season lists them (by class). */
export function mlaInvestigatorCodes(season: number): string[] {
	return mlaSeason(season)?.db.investigators.map((i) => i.code) ?? [];
}
