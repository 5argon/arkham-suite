/**
 * A standalone's Standalone Mode Instructions: whether it was played with them, the choices they have
 * the investigators make, what was picked (kept in the record's reserved `__standalone_choice`
 * section, choice id → option id or number), and the chaos bag those picks make.
 */
import {
	getCampaignLog,
	standaloneSetup,
	type StandaloneChoice,
	type StandaloneSetup
} from '@5argon/arkham-campaign-data';
import type { CampaignLogEntry } from '$lib/database/document';
import type { ScenarioChoiceDef } from '$lib/campaign/stats/scenario-extras';
import {
	firstNumber,
	firstString,
	makeEntry,
	RESERVED,
	type LocalLog
} from '$lib/campaign/records/recorded-state';

export type StandalonePicks = Record<string, string>;
export type ChaosBags = Record<string, Record<string, number>>;

/** Whether the campaign guide prints Standalone Mode Instructions for the scenario. */
export function hasStandaloneInstructions(catalogue: string, scenario: string): boolean {
	return (getCampaignLog(catalogue)?.en.standaloneInstructions?.[scenario]?.length ?? 0) > 0;
}

/** Whether a standalone was played with its Standalone Mode Instructions, as it is unless it says
 *  it wasn't. */
export function playedWithInstructions(logs: readonly CampaignLogEntry[]): boolean {
	return !logs.some((e) => e.section === RESERVED.standaloneWithoutInstructions);
}

/**
 * The logs saying whether the standalone was played with its Standalone Mode Instructions. Without
 * them, the picks and scores the instructions ask for go too: they describe a play that followed
 * them.
 */
export function withInstructionsPlayed(
	logs: readonly LocalLog[],
	scenario: string,
	played: boolean
): LocalLog[] {
	const instructionsOnly = new Set<string>([
		RESERVED.standaloneWithoutInstructions,
		...(played ? [] : [RESERVED.standaloneChoice, RESERVED.standaloneScore])
	]);
	const rest = logs.filter((e) => !instructionsOnly.has(e.section));
	return played ? rest : [...rest, makeEntry(RESERVED.standaloneWithoutInstructions, scenario)];
}

export function standalonePicks(logs: readonly CampaignLogEntry[]): StandalonePicks {
	const picks: StandalonePicks = {};
	for (const e of logs)
		if (e.section === RESERVED.standaloneChoice) {
			const value = firstString(e.args);
			if (value) picks[e.key] = value;
		}
	return picks;
}

/** The picks as the reserved section's entries; an empty value is left out. */
export function pickEntries(picks: StandalonePicks): LocalLog[] {
	return Object.entries(picks)
		.filter(([, value]) => value !== '')
		.map(([id, value]) => makeEntry(RESERVED.standaloneChoice, id, [{ type: 'string', value }]));
}

/** The option of a choice that was picked. */
function picked(choice: StandaloneChoice, picks: StandalonePicks) {
	return choice.options?.find((o) => o.id === picks[choice.id]);
}

/**
 * The bag of each difficulty the setup offers, with the picks: a picked version's own bag in place
 * of the instructions' one, then every picked option's tokens added.
 */
export function standaloneBags(setup: StandaloneSetup, picks: StandalonePicks): ChaosBags {
	const options = (setup.choices ?? []).flatMap((c) => picked(c, picks) ?? []);
	const out: ChaosBags = {};
	for (const difficulty of setup.difficulties) {
		const base =
			options.find((o) => o.chaosBag?.[difficulty])?.chaosBag?.[difficulty] ??
			setup.chaosBag[difficulty];
		if (!base) continue;
		const bag = { ...base };
		for (const o of options)
			for (const [token, n] of Object.entries(o.add ?? {})) bag[token] = (bag[token] ?? 0) + n;
		out[difficulty] = bag;
	}
	return out;
}

/** Whether picking in this choice can change the bag. */
export function choiceChangesBag(choice: StandaloneChoice): boolean {
	return (choice.options ?? []).some((o) => o.add || o.chaosBag);
}

export interface StandaloneChoiceView {
	choice: StandaloneChoice;
	/** The control the Extra tab draws for it. */
	def: ScenarioChoiceDef;
	notes: string[];
}

/** The choices a scenario's Standalone Mode Instructions ask for, with their printed words, ready
 *  for the Extra tab's control. */
export function standaloneChoiceViews(catalogue: string, scenario: string): StandaloneChoiceView[] {
	const setup = standaloneSetup(catalogue, scenario);
	const en = getCampaignLog(catalogue)?.en.standaloneChoices ?? {};
	return (setup?.choices ?? []).map((choice) => {
		const text = en[`${scenario}.${choice.id}`];
		const label = text?.label ?? choice.id;
		const def: ScenarioChoiceDef = choice.number
			? {
					id: choice.id,
					label,
					options: [],
					control: 'counter',
					min: choice.number.min,
					max: choice.number.max
				}
			: {
					id: choice.id,
					label,
					control: 'radio',
					options: (choice.options ?? []).map((o) => ({
						value: o.id,
						label: text?.options?.[o.id] ?? o.id
					}))
				};
		return { choice, def, notes: text?.notes ?? [] };
	});
}

/** A recorded chaos bag (its reserved section's entries) as token code → count. */
export function bagOf(entries: readonly CampaignLogEntry[]): Record<string, number> {
	const bag: Record<string, number> = {};
	for (const e of entries) bag[e.key] = firstNumber(e.args) ?? 0;
	return bag;
}

/** The same tokens, a token at 0 being the same as one left out. */
export function sameBag(
	a: Record<string, number> | undefined,
	b: Record<string, number> | undefined
): boolean {
	if (!a || !b) return false;
	const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
	return [...keys].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
}

export interface StandaloneScoreView {
	id: string;
	label: string;
	min?: number;
	max?: number;
}

/** What a scenario's Standalone Mode Instructions count a play by, with their goal sentence. */
export function standaloneScoreViews(
	catalogue: string,
	scenario: string
): { goal: string | null; scores: StandaloneScoreView[] } {
	const setup = standaloneSetup(catalogue, scenario);
	const en = getCampaignLog(catalogue)?.en;
	return {
		goal: en?.standaloneGoals?.[scenario] ?? null,
		scores: (setup?.scores ?? []).map((s) => ({
			id: s.id,
			label: en?.standaloneScores?.[`${scenario}.${s.id}`] ?? s.id,
			min: s.min,
			max: s.max
		}))
	};
}

/** The scores a standalone recorded, kept in the reserved `__standalone_score` section. */
export function standaloneScores(logs: readonly CampaignLogEntry[]): Record<string, number> {
	const out: Record<string, number> = {};
	for (const e of logs)
		if (e.section === RESERVED.standaloneScore) {
			const n = firstNumber(e.args);
			if (n !== undefined) out[e.key] = n;
		}
	return out;
}

/** The logs with one score set, or cleared with null. */
export function withStandaloneScore(
	logs: LocalLog[],
	id: string,
	value: number | null
): LocalLog[] {
	const rest = logs.filter((e) => !(e.section === RESERVED.standaloneScore && e.key === id));
	return value === null
		? rest
		: [
				...rest,
				makeEntry(RESERVED.standaloneScore, id, [{ type: 'number', value: String(value) }])
			];
}
