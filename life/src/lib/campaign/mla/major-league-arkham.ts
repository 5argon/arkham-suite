/**
 * The Major League Arkham rounds a profile played at home: per season, every round with its best
 * scores, the best points each metric got, and where the best score would place among the teams
 * that played it in the league. Only MLA runs that follow their season's rules count, so every run
 * has 2 decks, each with its player.
 */
import type { AhdbDeck } from '@5argon/arkham-kohaku';
import { mlaResults, mlaSeason } from '@5argon/arkham-mla';
import {
	mlaRunScore,
	resolveParticipant,
	sortDecksByParticipants,
	sortParticipants,
	type DatabaseDocument,
	type DeckRecord,
	type StandaloneRecord
} from '$lib/database/document';
import { mlaRunIssues } from './mla-rules';

/** Who played one deck of an MLA run, and its investigator. */
export interface MajorLeagueArkhamPlayer {
	name: string;
	/** The investigator card the deck was played with. */
	investigator: string;
	/** The player's avatar card; a league competitor has none. */
	iconCardCode?: string;
	/** The deck's list, for a deck recorded with one. */
	deck?: MajorLeagueArkhamDeck;
}

/** A deck's latest list as ArkhamDB writes it, as much as the deck viewer needs: no dates or ids.
 *  Only the best runs keep theirs, so a season holds at most 2 × 3 per round. */
export interface MajorLeagueArkhamDeck {
	/** The deck's own name; null when stripped. */
	name: string | null;
	/** Its description, Markdown, at most {@link MAJOR_LEAGUE_ARKHAM_DESCRIPTION_LIMIT} characters
	 *  and "..." after; empty when stripped with the deck names. */
	description: string;
	slots: Record<string, number>;
	sideSlots: Record<string, number>;
	ignoreDeckLimitSlots: Record<string, number>;
	/** The investigator's options and customizations, as ArkhamDB's `meta` JSON. */
	meta: string;
	tabooId: number | null;
}

/** One MLA run of a round. */
export interface MajorLeagueArkhamPlay {
	/** ms since epoch. */
	date: number | null;
	score: number;
	/** Points by metric id, for the metrics entered. */
	points: Record<string, number>;
	/** 1P then 2P, its decks in the order its players are listed. A two-handed solo has the same
	 *  player on both. */
	players: [MajorLeagueArkhamPlayer, MajorLeagueArkhamPlayer];
}

export interface MajorLeagueArkhamRound {
	/** `@5argon/arkham-mla` match id. */
	match: string;
	plays: number;
	/** The best MLA runs, best first, at most 3. A tie goes to the earlier run. */
	best: MajorLeagueArkhamPlay[];
	/** The most points each metric got in any run, by metric id. */
	metricBest: Record<string, number>;
	/** Where the best score would place among the league's teams in this round: 1 + the teams that
	 *  scored more. Null without a run. */
	leagueRank: number | null;
	/** How many places that ranking has: the teams that played this round in the league, and this
	 *  profile. */
	leaguePlaces: number;
}

export interface MajorLeagueArkhamSeason {
	season: number;
	plays: number;
	/** Every round of the season in play order, played or not. */
	rounds: MajorLeagueArkhamRound[];
}

export const MAJOR_LEAGUE_ARKHAM_BEST = 3;
/** The most of a deck's description a run keeps, so a long one can't swell a compiled profile. */
export const MAJOR_LEAGUE_ARKHAM_DESCRIPTION_LIMIT = 2000;

function shortDescription(text: string): string {
	const chars = [...text];
	return chars.length > MAJOR_LEAGUE_ARKHAM_DESCRIPTION_LIMIT
		? `${chars.slice(0, MAJOR_LEAGUE_ARKHAM_DESCRIPTION_LIMIT).join('').trimEnd()}...`
		: text;
}

/** Seasons with at least one play, oldest first. A run that breaks its season's rules counts once
 *  it is fixed. */
export function buildMajorLeagueArkham(
	doc: DatabaseDocument,
	records: readonly StandaloneRecord[]
): MajorLeagueArkhamSeason[] {
	const bySeason = new Map<number, StandaloneRecord[]>();
	for (const r of records) {
		const mla = r.majorLeagueArkham;
		if (!mla || !mlaSeason(mla.season) || mlaRunIssues(r).length) continue;
		bySeason.set(mla.season, [...(bySeason.get(mla.season) ?? []), r]);
	}
	return [...bySeason.entries()]
		.sort(([a], [b]) => a - b)
		.map(([season, plays]) => ({
			season,
			plays: plays.length,
			rounds: (mlaSeason(season)?.db.matches ?? []).map((match) =>
				buildRound(
					doc,
					season,
					match.id,
					plays.filter((r) => r.majorLeagueArkham?.match === match.id)
				)
			)
		}));
}

/** A deck's latest list, or nothing for a deck recorded without one. */
function runDeck(deck: DeckRecord): MajorLeagueArkhamDeck | undefined {
	const last = [...deck.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
	if (!last) return undefined;
	try {
		const d = JSON.parse(last.ahdbJson) as Partial<AhdbDeck>;
		return {
			name: d.name ?? null,
			description: shortDescription(d.description_md ?? ''),
			slots: d.slots ?? {},
			sideSlots: d.sideSlots ?? {},
			ignoreDeckLimitSlots: d.ignoreDeckLimitSlots ?? {},
			meta: d.meta ?? '',
			tabooId: d.taboo_id ?? null
		};
	} catch {
		return undefined;
	}
}

/** A run's 2 decks with their players, in the order its players are listed. */
function seats(
	doc: DatabaseDocument,
	r: StandaloneRecord
): MajorLeagueArkhamPlay['players'] | null {
	const participants = sortParticipants(doc, r.participants);
	const [a, b, ...rest] = sortDecksByParticipants(participants, r.decks).map((d) => {
		const owner = participants.find((p) => p.playerCode === d.ownerCode);
		if (!owner) return null;
		const { name, iconCardCode } = resolveParticipant(doc, owner);
		const deck = runDeck(d);
		return {
			name,
			investigator: d.investigator.investigatorCode,
			iconCardCode,
			...(deck ? { deck } : {})
		};
	});
	return a && b && !rest.length ? [a, b] : null;
}

function buildRound(
	doc: DatabaseDocument,
	season: number,
	match: string,
	records: readonly StandaloneRecord[]
): MajorLeagueArkhamRound {
	const scored = records.flatMap((r): MajorLeagueArkhamPlay[] => {
		const mla = r.majorLeagueArkham;
		const players = seats(doc, r);
		if (!mla || !players) return [];
		return [
			{ date: r.finishDate ?? null, score: mlaRunScore(mla), points: { ...mla.points }, players }
		];
	});
	scored.sort((a, b) => b.score - a.score || (a.date ?? Infinity) - (b.date ?? Infinity));
	// A metric an MLA run has no points for gave it 0.
	const metricBest: Record<string, number> = {};
	const metrics = mlaSeason(season)?.db.matches.find((m) => m.id === match)?.metrics ?? [];
	for (const play of scored)
		for (const { id } of metrics)
			metricBest[id] = Math.max(metricBest[id] ?? -Infinity, play.points[id] ?? 0);
	const league = mlaResults(season, match);
	const top = scored[0]?.score;
	return {
		match,
		plays: records.length,
		best: scored.slice(0, MAJOR_LEAGUE_ARKHAM_BEST),
		metricBest,
		leagueRank: top === undefined ? null : 1 + league.filter((t) => t.total > top).length,
		leaguePlaces: league.length + 1
	};
}
