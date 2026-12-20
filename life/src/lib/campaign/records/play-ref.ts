/** One play as a campaign widget shows it on a line: where it was played, who played it and when.
 *  Its campaign's title is looked up from the profile's campaigns by `campaignId`, so a stripped
 *  name stays stripped. */
import type { Play } from './play';
import { inDifficultyOrder } from '../utils/difficulty';

export interface PlayRef {
	/** The database campaign id, for its title and log sheet. */
	campaignId: string | null;
	difficulty: string;
	/** Canonical investigator codes. */
	investigators: string[];
	date: number | null;
}

/** `play` as a {@link PlayRef}, with every investigator of the play or the profile subject's own. */
export function playRef(play: Play, investigators: 'all' | 'subject' = 'all'): PlayRef {
	return {
		campaignId: play.rec.campaignId ?? null,
		difficulty: play.difficulty,
		investigators:
			(investigators === 'all' ? play.rec.investigators : play.rec.subjectInvestigators) ?? [],
		date: play.rec.finishDate ?? null
	};
}

/** Newest first; undated plays last. */
export const newestFirst = (a: PlayRef, b: PlayRef): number =>
	(b.date ?? -Infinity) - (a.date ?? -Infinity);

/** A play ranked by a score, with the cards that make it up when the score counts some. */
export interface RankedPlay extends PlayRef {
	score: number;
	cards?: string[];
	/** Any other ids the play is shown with, e.g. the memories behind a memory count. */
	items?: string[];
}

/** Each difficulty played, in difficulty order, with its best ranked plays. */
export type RankedPlays = { difficulty: string; plays: RankedPlay[] }[];

/** Per difficulty, the `limit` plays with the most (or fewest) of `score`; a play without a score is
 *  left out. On a tie the newer play goes first; undated plays last. */
export function rankPlays(
	plays: readonly Play[],
	score: (p: Play) => number | null,
	{
		order,
		limit = 3,
		cards,
		items
	}: {
		order: 'most' | 'fewest';
		limit?: number;
		cards?: (p: Play) => string[];
		items?: (p: Play) => string[];
	}
): RankedPlays {
	const byDifficulty = new Map<string, RankedPlay[]>();
	for (const p of plays) {
		const s = score(p);
		if (s === null) continue;
		const list = byDifficulty.get(p.difficulty) ?? [];
		list.push({
			...playRef(p),
			score: s,
			...(cards ? { cards: cards(p) } : {}),
			...(items ? { items: items(p) } : {})
		});
		byDifficulty.set(p.difficulty, list);
	}
	const sign = order === 'most' ? -1 : 1;
	return inDifficultyOrder([...byDifficulty.keys()]).map((difficulty) => ({
		difficulty,
		plays: byDifficulty
			.get(difficulty)!
			.sort((a, b) => sign * (a.score - b.score) || (b.date ?? -Infinity) - (a.date ?? -Infinity))
			.slice(0, limit)
	}));
}
