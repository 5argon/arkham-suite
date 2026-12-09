/** Labels and ordering for the four difficulty tiers, shared by every per-difficulty breakdown. */
import * as m from '$lib/paraglide/messages.js';
import { ALL_DIFFICULTIES, type Difficulty } from '../profile/profile-settings';
import type { Tally } from './tally';

/** Easiest to hardest. */
export const DIFFICULTY_ORDER: readonly Difficulty[] = ALL_DIFFICULTIES;

/** Which of two plays tied on a highscore holds it: the harder difficulty, then the newer one, so
 *  matching a maxed-out score moves the record (an undated play last). Negative when `a` does. */
export function highscoreTieOrder(
	a: { difficulty: string; date: number | null },
	b: { difficulty: string; date: number | null }
): number {
	const rank = (d: string) => (DIFFICULTY_ORDER as readonly string[]).indexOf(d);
	return rank(b.difficulty) - rank(a.difficulty) || (b.date ?? -Infinity) - (a.date ?? -Infinity);
}

/** Unknown tier ids pass through. */
export function difficultyLabel(tier: string): string {
	return m.shared_difficulty({ tier });
}

/** Easy / Std / Hard / Expert, for tight tables. */
export function difficultyAbbr(tier: string): string {
	return m.shared_difficulty_abbr({ tier });
}

/** "1 time" / "N times", the unit of a per-difficulty count breakdown. */
export function nTimes(n: number): string {
	return m.shared_count_time({ count: n });
}

/** The tiers present in a per-tier map: known tiers in order, then unknown ones as they appear. */
export function orderedDifficulties(byDifficulty: Record<string, number>): string[] {
	const known: string[] = DIFFICULTY_ORDER.filter((t) => t in byDifficulty);
	const extra = Object.keys(byDifficulty).filter(
		(t) => !(DIFFICULTY_ORDER as readonly string[]).includes(t)
	);
	return [...known, ...extra];
}

/** Tier ids easiest to hardest, unknown ones last in their original order. */
export function inDifficultyOrder(tiers: string[]): string[] {
	return orderedDifficulties(Object.fromEntries(tiers.map((t) => [t, 1])));
}

/** e.g. "Standard 4 times, Hard 1 time" — positive tiers only, each value rendered by `fmt`. */
export function difficultyBreakdown(
	byDifficulty: Record<string, number>,
	fmt: (n: number) => string = nTimes,
	sep = ', '
): string {
	return orderedDifficulties(byDifficulty)
		.filter((t) => (byDifficulty[t] ?? 0) > 0)
		.map((t) => `${difficultyLabel(t)} ${fmt(byDifficulty[t])}`)
		.join(sep);
}

/** A tally's hover line: `zero()` when never reached, else `some(times)` plus a per-tier breakdown
 *  when more than one tier is involved. */
export function tallyDetail(
	t: Tally | undefined,
	zero: () => string,
	some: (times: string) => string
): string {
	const c = t?.total ?? 0;
	if (c === 0) return zero();
	const base = some(nTimes(c));
	const bd =
		t && Object.keys(t.byDifficulty).length > 1
			? difficultyBreakdown(t.byDifficulty, (n) => `×${n}`, ' · ')
			: '';
	return bd ? `${base} · ${bd}` : base;
}
