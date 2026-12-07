/**
 * A read-only view over one recorded play for the per-campaign builders, so every builder reads
 * notes, counts, section items and Extra inputs the same way.
 */
import type { Tally } from '../utils/tally';
import { bumpTally, emptyTally, ensureTally } from '../utils/tally';
import type { CampaignRecord } from './campaign-record';
import { foldIntoOriginal } from './campaign-family';
import { splitCodes } from './extra-fields';
import { noteKey } from './log-keys';

export { noteKey };

/** The difficulty of a play recorded without one. */
const DEFAULT_DIFFICULTY = 'standard';

/** A play's difficulty. */
export function difficultyOf(rec: Pick<CampaignRecord, 'recorded'>): string {
	return rec.recorded.difficulty ?? DEFAULT_DIFFICULTY;
}

export interface Play {
	readonly rec: CampaignRecord;
	readonly difficulty: string;
	/** A full `"section.id"` log key (or a bare note id) was recorded. */
	has(key: string): boolean;
	/** The key was recorded and then crossed off. */
	crossed(key: string): boolean;
	/** The numeric argument recorded on a log key, or a count section's value. */
	count(key: string): number | undefined;
	/** The item ids recorded in a cards / supplies / keys / checklist section. */
	items(section: string): ReadonlySet<string>;
	/** Extra: the resolution reached. A Return-to play answers for the original scenario it
	 *  replayed (`foldIntoOriginal`), as every Extra read here does. */
	resolution(scenario: string): string | undefined;
	/** Extra: a scenario choice value. */
	choice(scenario: string, choiceId: string): string | undefined;
	/** Extra: the reward recorded (victory display or Experience). */
	xp(scenario: string): number | undefined;
}

const NO_ITEMS: ReadonlySet<string> = new Set();

export function readPlay(rec: CampaignRecord): Play {
	const logs = rec.recorded.recordedLogs ?? NO_ITEMS;
	const counts = rec.recorded.logCounts ?? {};
	// A Return-to play is read with its original's scenario ids.
	const folded = foldIntoOriginal(rec);
	const resolutions = folded.scenarioResolutions ?? {};
	const choices = folded.scenarioChoices ?? {};
	const xp = folded.scenarioXp ?? {};
	return {
		rec,
		difficulty: difficultyOf(rec),
		has: (key) => logs.has(noteKey(key)),
		crossed: (key) => rec.recorded.crossedLogs?.has(noteKey(key)) ?? false,
		count: (key) => counts[noteKey(key)] ?? counts[key],
		items: (section) => rec.recorded.recordedSectionItems?.[section] ?? NO_ITEMS,
		resolution: (scenario) => resolutions[scenario],
		choice: (scenario, choiceId) => choices[`${scenario}.${choiceId}`],
		xp: (scenario) => xp[scenario]
	};
}

/** How many plays recorded each note: `{ killed: 'killed_silas_bishop' }` → `{ killed: 2 }`. */
export function countNotes<K extends string>(
	plays: readonly Play[],
	spec: Record<K, string>
): Record<K, number> {
	const out = {} as Record<K, number>;
	for (const field of Object.keys(spec) as K[])
		out[field] = plays.filter((p) => p.has(spec[field])).length;
	return out;
}

/** {@link countNotes} with a per-difficulty breakdown. */
export function tallyNotes<K extends string>(
	plays: readonly Play[],
	spec: Record<K, string>
): Record<K, Tally> {
	const out = {} as Record<K, Tally>;
	for (const field of Object.keys(spec) as K[]) {
		const t = (out[field] = emptyTally());
		for (const p of plays) if (p.has(spec[field])) bumpTally(t, p.difficulty);
	}
	return out;
}

/** Plays matching `pred`, as a per-difficulty tally. */
export function tallyPlays(plays: readonly Play[], pred: (p: Play) => boolean): Tally {
	const t = emptyTally();
	for (const p of plays) if (pred(p)) bumpTally(t, p.difficulty);
	return t;
}

/** An Extra answer read as a number; undefined when unanswered or not a number. */
export function choiceNumber(p: Play, scenario: string, choiceId: string): number | undefined {
	const raw = p.choice(scenario, choiceId);
	const n = raw == null || raw === '' ? NaN : Number(raw);
	return Number.isFinite(n) ? n : undefined;
}

/** The card codes an Extra card picker recorded, from its comma-joined answer. */
export function pickedCards(p: Play, scenario: string, choiceId: string): string[] {
	return splitCodes(p.choice(scenario, choiceId) ?? '');
}

/** How many plays ended on each value of a per-play number: `{ '5': Tally, '6': Tally }`. */
export function tallyValues(
	plays: readonly Play[],
	value: (p: Play) => number | null | undefined
): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const p of plays) {
		const v = value(p);
		if (v == null) continue;
		bumpTally(ensureTally(out, String(v)), p.difficulty);
	}
	return out;
}

/** {@link tallyValues} as rows, lowest value first. */
export function tallyValueRows(
	plays: readonly Play[],
	value: (p: Play) => number | null | undefined
): { value: number; tally: Tally }[] {
	return Object.entries(tallyValues(plays, value))
		.map(([v, tally]) => ({ value: Number(v), tally }))
		.sort((a, b) => a.value - b.value);
}

/** The highest value of a per-play number on each difficulty, over the plays that have one. */
export function bestPerTier(
	plays: readonly Play[],
	value: (p: Play) => number | null | undefined
): Record<string, number> {
	const out: Record<string, number> = {};
	for (const p of plays) {
		const v = value(p);
		if (v == null) continue;
		out[p.difficulty] = Math.max(out[p.difficulty] ?? 0, v);
	}
	return out;
}
