/** Accumulators shared by the per-campaign builders and the stats layer. */

/** A count with its per-difficulty breakdown, e.g. `{ total: 5, byDifficulty: { standard: 4, hard: 1 } }`. */
export interface Tally {
	total: number;
	byDifficulty: Record<string, number>;
	/** The plays behind it, as indices into the profile's `playIds`, each once and ascending; absent
	 *  when none was told (a count bumped by difficulty alone). */
	plays?: number[];
}

/** What a count is bumped for: a difficulty alone, or a play (its difficulty and record), which
 *  also records which play it was. */
export type TallyPlay = string | { difficulty: string; rec?: { playIndex?: number } };

export function emptyTally(): Tally {
	return { total: 0, byDifficulty: {} };
}

export function bumpTally(t: Tally, who: TallyPlay, by = 1): void {
	const tier = typeof who === 'string' ? who : who.difficulty;
	t.total += by;
	t.byDifficulty[tier] = (t.byDifficulty[tier] ?? 0) + by;
	const index = typeof who === 'string' ? undefined : who.rec?.playIndex;
	if (index !== undefined) addPlay(t, index);
}

/** Records `index` among the tally's plays, keeping them ascending and unique. */
function addPlay(t: Tally, index: number): void {
	const plays = (t.plays ??= []);
	let i = plays.length;
	while (i > 0 && plays[i - 1] > index) i--;
	if (plays[i - 1] !== index) plays.splice(i, 0, index);
}

/** The tally at `key`, created empty when missing. */
export function ensureTally(map: Record<string, Tally>, key: string): Tally {
	return (map[key] ??= emptyTally());
}

export function mergeTally(a: Tally, b: Tally): Tally {
	const out: Tally = { total: a.total + b.total, byDifficulty: { ...a.byDifficulty } };
	for (const [tier, n] of Object.entries(b.byDifficulty))
		out.byDifficulty[tier] = (out.byDifficulty[tier] ?? 0) + n;
	if (a.plays || b.plays) {
		out.plays = [...(a.plays ?? [])];
		for (const index of b.plays ?? []) addPlay(out, index);
	}
	return out;
}

/** Adds `by` to `map[key]` and returns the new count. */
export function bumpCount<K extends string | number>(
	map: Record<K, number>,
	key: K,
	by = 1
): number {
	return (map[key] = (map[key] ?? 0) + by);
}

/** The highest and lowest of the values recorded so far; null until one is. */
export interface Extent {
	max: number | null;
	min: number | null;
}

export function extentOf(values: Iterable<number | null | undefined>): Extent {
	let max: number | null = null;
	let min: number | null = null;
	for (const v of values) {
		if (v == null) continue;
		max = max === null ? v : Math.max(max, v);
		min = min === null ? v : Math.min(min, v);
	}
	return { max, min };
}

/** A card with the finish date of the play it comes from. */
export interface DatedCard {
	code: string;
	finishDate: number | null;
	/** The play's campaign, to open its log sheet. */
	campaignId?: string | null;
}

/** Newest first by finish date (undated last), keeping at most `cap`. */
export function recentFirst<T extends { finishDate: number | null }>(
	items: T[],
	cap = Infinity
): T[] {
	return [...items].sort((a, b) => (b.finishDate ?? 0) - (a.finishDate ?? 0)).slice(0, cap);
}
