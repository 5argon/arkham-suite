/**
 * A read-only view over one recorded play for the per-campaign builders, so every builder reads
 * notes, counts, section items and Extra inputs the same way.
 */
import type { Tally } from '../utils/tally';
import { bumpTally, emptyTally, ensureTally } from '../utils/tally';
import type { CampaignRecord } from './campaign-record';
import { splitCodes } from './extra-fields';
import { noteKey } from './log-keys';

export { noteKey };

const RETURN_TO_PREFIX = 'return_to_';

/** The tier of a play recorded without one. */
export const DEFAULT_TIER = 'standard';

/** A play's difficulty tier. */
export function tierOf(rec: Pick<CampaignRecord, 'recorded'>): string {
	return rec.recorded.difficulty ?? DEFAULT_TIER;
}

export interface Play {
	readonly rec: CampaignRecord;
	/** The play's difficulty tier. */
	readonly tier: string;
	/** A full `"section.id"` log key (or a bare note id) was recorded. */
	has(key: string): boolean;
	/** The key was recorded and then crossed off. */
	crossed(key: string): boolean;
	/** The numeric argument recorded on a log key, or a count section's value. */
	count(key: string): number | undefined;
	/** The item ids recorded in a cards / supplies / keys / checklist section. */
	items(section: string): ReadonlySet<string>;
	/** Extra: the resolution reached. Return-to plays record it under the `return_to_` scenario id. */
	resolution(scenario: string): string | undefined;
	/** Extra: a scenario choice value, with the same Return-to fallback as {@link resolution}. */
	choice(scenario: string, choiceId: string): string | undefined;
	/** Extra: the reward recorded (victory display or Experience), with the same Return-to fallback. */
	xp(scenario: string): number | undefined;
}

const NO_ITEMS: ReadonlySet<string> = new Set();

export function readPlay(rec: CampaignRecord): Play {
	const logs = rec.recorded.recordedLogs ?? NO_ITEMS;
	const counts = rec.recorded.logCounts ?? {};
	const resolutions = rec.scenarioResolutions ?? {};
	const choices = rec.scenarioChoices ?? {};
	const xp = rec.scenarioXp ?? {};
	return {
		rec,
		tier: tierOf(rec),
		has: (key) => logs.has(noteKey(key)),
		crossed: (key) => rec.recorded.crossedLogs?.has(noteKey(key)) ?? false,
		count: (key) => counts[noteKey(key)] ?? counts[key],
		items: (section) => rec.recorded.recordedSectionItems?.[section] ?? NO_ITEMS,
		resolution: (scenario) => resolutions[scenario] ?? resolutions[RETURN_TO_PREFIX + scenario],
		choice: (scenario, choiceId) =>
			choices[`${scenario}.${choiceId}`] ?? choices[`${RETURN_TO_PREFIX}${scenario}.${choiceId}`],
		xp: (scenario) => xp[scenario] ?? xp[RETURN_TO_PREFIX + scenario]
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
		for (const p of plays) if (p.has(spec[field])) bumpTally(t, p.tier);
	}
	return out;
}

/** Plays matching `pred`, as a per-difficulty tally. */
export function tallyPlays(plays: readonly Play[], pred: (p: Play) => boolean): Tally {
	const t = emptyTally();
	for (const p of plays) if (pred(p)) bumpTally(t, p.tier);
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
		bumpTally(ensureTally(out, String(v)), p.tier);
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
		out[p.tier] = Math.max(out[p.tier] ?? 0, v);
	}
	return out;
}
