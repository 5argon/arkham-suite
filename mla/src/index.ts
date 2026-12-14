import { SEASONS } from './generated.js';
import type { MlaDeck, MlaMatch, MlaMetric, MlaResult, MlaSeason } from './types.js';

export * from './types.js';

/** Every season, oldest first. */
export function mlaSeasons(): MlaSeason[] {
	return SEASONS;
}

export function mlaSeason(season: number): MlaSeason | undefined {
	return SEASONS.find((s) => s.db.season === season);
}

export function mlaMatch(season: number, match: string): MlaMatch | undefined {
	return mlaSeason(season)?.db.matches.find((m) => m.id === match);
}

/** Card codes of the season's pool, investigators, signatures and fixed weaknesses included. */
export function mlaPoolCodes(season: number): string[] {
	return mlaSeason(season)?.pool.cards.map((c) => c.code) ?? [];
}

export function mlaInvestigatorCodes(season: number): string[] {
	return mlaSeason(season)?.db.investigators.map((i) => i.code) ?? [];
}

/** The fixed basic weakness an investigator plays with in a match. */
export function mlaBasicWeakness(season: number, investigator: string, match: string): string | undefined {
	const inv = mlaSeason(season)?.db.investigators.find((i) => i.code === investigator);
	return inv?.basicWeakness.find((w) => !w.matches || w.matches.includes(match))?.code;
}

/**
 * Points for a metric from what happened: `count` things (Royal Emissary defeats, depth levels,
 * investigators who finished their class challenge…), 1 or 0 for a yes/no metric.
 */
export function mlaMetricPoints(metric: MlaMetric, count: number, investigators = 2): number {
	const cap = metric.maxCount ?? (metric.perInvestigator ? investigators : Infinity);
	return Math.min(Math.max(count, 0), cap) * metric.pointsEach;
}

/** The most points a metric can give, or undefined when it has no cap (Victory, The Depths). */
export function mlaMetricMaxPoints(metric: MlaMetric, investigators = 2): number | undefined {
	const cap = metric.maxCount ?? (metric.perInvestigator ? investigators : undefined);
	if (cap === undefined) return undefined;
	return Math.max(cap * metric.pointsEach, 0);
}

/** Published team scores of a match, highest total first. */
export function mlaResults(season: number, match: string): MlaResult[] {
	return (mlaSeason(season)?.results ?? []).filter((r) => r.match === match).sort((a, b) => b.total - a.total);
}

export function mlaDecks(season: number, match?: string): MlaDeck[] {
	const decks = mlaSeason(season)?.decks ?? [];
	return match ? decks.filter((d) => d.match === match) : decks;
}
