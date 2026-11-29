/**
 * The Extra tab's per-scenario inputs summed over a family's plays: each scenario's reward
 * highscore, and how many plays recorded each value of each Extra choice.
 */
import { getCampaignLog, playableScenarios, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import {
	familyScenarioMeta,
	familyScenarioNames,
	recordsByFamily,
	returnToCodeFor
} from '../records/campaign-family';
import { tierOf } from '../records/play';
import { choiceLabel } from './scenario-extras';

export interface ChoiceValueStat {
	value: string;
	/** Plays that recorded this choice value. */
	played: number;
}
export interface ScenarioChoiceAgg {
	id: string;
	label: string;
	values: ChoiceValueStat[];
}
export interface ScenarioXpStat {
	scenario: string;
	/** The campaign-data scenario name; the de-slugged id when it has none. */
	name: string;
	best: number;
	total: number;
	/** Best reward recorded per difficulty tier, e.g. `{ standard: 12, hard: 8 }`. */
	bestByTier: Record<string, number>;
	choices?: ScenarioChoiceAgg[];
}
export interface CampaignScenarioXp {
	family: string;
	name: string;
	scenarios: ScenarioXpStat[];
}

interface XpAgg {
	best: number;
	total: number;
	byTier: Record<string, number>;
}
interface ChoiceAgg {
	label: string;
	byValue: Map<string, number>;
}

/** A scenario id as a title, for a scenario campaign-data has no name for. */
export function deslugScenario(id: string): string {
	return id
		.replace(/^\d+[a-z]?_/, '')
		.replace(/_/g, ' ')
		.replace(/\b\w/g, (c) => c.toUpperCase());
}

/** A scenario's display name. campaign-data gives a numbered repeat (`fatal_mirage_2`) its base
 *  scenario's name, so the number is appended ("Fatal Mirage 2"). `names` is the family's
 *  `scenarioNames`; `orderIndex` maps each playable scenario id to its position. */
export function scenarioDisplayName(
	scenario: string,
	names: Record<string, string>,
	orderIndex: Map<string, number>
): string {
	const baseName = names[scenario] ?? deslugScenario(scenario);
	const rep = /^(.+)_(\d+)$/.exec(scenario);
	return rep && orderIndex.has(rep[1]) && !baseName.endsWith(rep[2])
		? `${baseName} ${rep[2]}`
		: baseName;
}

/** A family's playable scenarios in book order. A base family that merges its Return-to box lists
 *  the box's own scenarios after its own. */
function scenarioOrder(family: string, log: CampaignLog, mergeReturnTo: boolean): string[] {
	const order = [...playableScenarios(log)];
	const rtCode = mergeReturnTo ? returnToCodeFor(family) : null;
	const rtLog = rtCode ? getCampaignLog(rtCode) : null;
	if (rtLog) {
		const known = new Set((log.db.scenarioMeta ?? []).map((m) => m.id));
		for (const id of playableScenarios(rtLog)) if (!known.has(id)) order.push(id);
	}
	return order;
}

export function buildScenarioXp(
	records: CampaignRecord[],
	mergeReturnTo = true
): CampaignScenarioXp[] {
	const withExtras = records.filter(
		(rec) =>
			Object.keys(rec.scenarioXp ?? {}).length > 0 ||
			Object.keys(rec.scenarioChoices ?? {}).length > 0
	);
	const out: CampaignScenarioXp[] = [];
	for (const [family, { log, recs }] of recordsByFamily(withExtras, mergeReturnTo)) {
		const xp = new Map<string, XpAgg>();
		const choices = new Map<string, Map<string, ChoiceAgg>>();
		for (const rec of recs) {
			const recLog = getCampaignLog(rec.campaignCode) ?? log;
			const tier = tierOf(rec);
			for (const [scenario, val] of Object.entries(rec.scenarioXp ?? {})) {
				let s = xp.get(scenario);
				if (!s) xp.set(scenario, (s = { best: 0, total: 0, byTier: {} }));
				s.best = Math.max(s.best, val);
				s.total += val;
				s.byTier[tier] = Math.max(s.byTier[tier] ?? 0, val);
			}
			for (const [key, value] of Object.entries(rec.scenarioChoices ?? {})) {
				const dot = key.indexOf('.');
				if (dot < 0) continue;
				const scenario = key.slice(0, dot);
				const choiceId = key.slice(dot + 1);
				let byChoice = choices.get(scenario);
				if (!byChoice) choices.set(scenario, (byChoice = new Map()));
				let c = byChoice.get(choiceId);
				if (!c) {
					c = { label: choiceLabel(recLog, scenario, choiceId), byValue: new Map() };
					byChoice.set(choiceId, c);
				}
				c.byValue.set(value, (c.byValue.get(value) ?? 0) + 1);
			}
		}

		// Every playable scenario in book order, then any recorded scenario the family's scenarioMeta
		// knows; a recorded key it doesn't know (an ArkhamCards location id) is left out.
		const order = scenarioOrder(family, log, mergeReturnTo);
		const orderIndex = new Map(order.map((id, i) => [id, i]));
		const known = new Set(familyScenarioMeta(family, mergeReturnTo).map((m) => m.id));
		const names = familyScenarioNames(family, mergeReturnTo);
		const recorded = [...xp.keys(), ...choices.keys()].filter((id) => known.has(id));
		const scenarios: ScenarioXpStat[] = [...new Set([...order, ...recorded])]
			.sort(
				(a, b) =>
					(orderIndex.get(a) ?? Number.MAX_SAFE_INTEGER) -
					(orderIndex.get(b) ?? Number.MAX_SAFE_INTEGER)
			)
			.map((scenario) => {
				const x = xp.get(scenario);
				const byChoice = choices.get(scenario);
				return {
					scenario,
					name: scenarioDisplayName(scenario, names, orderIndex),
					best: x?.best ?? 0,
					total: x?.total ?? 0,
					bestByTier: x?.byTier ?? {},
					choices: byChoice
						? [...byChoice.entries()].map(([id, c]) => ({
								id,
								label: c.label,
								values: [...c.byValue.entries()]
									.map(([value, played]) => ({ value, played }))
									.sort((a, b) => a.value.localeCompare(b.value))
							}))
						: undefined
				};
			});
		out.push({ family, name: log.db.name, scenarios });
	}
	return out;
}
