/**
 * The Extra tab's per-scenario reward (victory display or Experience) over a family's plays: each
 * scenario's highscore and lifetime sum.
 */
import { getCampaignLog, playableScenarios, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import {
	familyScenarioMeta,
	familyScenarioNames,
	originalScenarioOf,
	recordsByFamily,
	returnToCodeFor
} from '../records/campaign-family';
import { difficultyOf } from '../records/play';
import { highscoreTieOrder } from '../utils/difficulty';

export interface ScenarioXpStat {
	scenario: string;
	/** The campaign-data scenario name; the de-slugged id when it has none. */
	name: string;
	/** 0 too when no play recorded a reward; `highscoreOf` tells that from a recorded 0. */
	best: number;
	total: number;
	/** Best reward recorded per difficulty tier, e.g. `{ standard: 12, hard: 8 }`. */
	bestByDifficulty: Record<string, number>;
	/** The campaign that recorded `best`; on a tie the harder difficulty, then the earlier play. */
	bestCampaignId: string | null;
}
export interface CampaignScenarioXp {
	family: string;
	name: string;
	scenarios: ScenarioXpStat[];
}

interface XpAgg {
	best: number;
	total: number;
	byDifficulty: Record<string, number>;
	bestCampaignId: string | null;
	bestDate: number | null;
	bestDifficulty: string;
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
 *  the scenarios only the box has after its own; the box's versions of its own scenarios count in
 *  them (`foldIntoOriginal`). */
function scenarioOrder(family: string, log: CampaignLog, mergeReturnTo: boolean): string[] {
	const order = [...playableScenarios(log)];
	const rtCode = mergeReturnTo ? returnToCodeFor(family) : null;
	const rtLog = rtCode ? getCampaignLog(rtCode) : null;
	if (rtCode && rtLog) {
		const known = new Set((log.db.scenarioMeta ?? []).map((m) => m.id));
		for (const id of playableScenarios(rtLog))
			if (!known.has(originalScenarioOf(rtCode, id))) order.push(id);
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
		// A scenario with only an Extra choice answered is listed too.
		const withChoice = new Set<string>();
		for (const rec of recs) {
			const tier = difficultyOf(rec);
			for (const [scenario, val] of Object.entries(rec.scenarioXp ?? {})) {
				let s = xp.get(scenario);
				if (!s)
					xp.set(
						scenario,
						(s = {
							best: 0,
							total: 0,
							byDifficulty: {},
							bestCampaignId: null,
							bestDate: null,
							bestDifficulty: tier
						})
					);
				const date = rec.finishDate ?? null;
				const holds =
					highscoreTieOrder(
						{ difficulty: tier, date },
						{ difficulty: s.bestDifficulty, date: s.bestDate }
					) < 0;
				const first = !Object.keys(s.byDifficulty).length;
				if (first || val > s.best || (val === s.best && holds)) {
					s.bestCampaignId = rec.campaignId ?? null;
					s.bestDate = date;
					s.bestDifficulty = tier;
				}
				s.best = Math.max(s.best, val);
				s.total += val;
				s.byDifficulty[tier] = Math.max(s.byDifficulty[tier] ?? 0, val);
			}
			for (const key of Object.keys(rec.scenarioChoices ?? {})) {
				const dot = key.indexOf('.');
				if (dot >= 0) withChoice.add(key.slice(0, dot));
			}
		}

		// Every playable scenario in book order, then any recorded scenario the family's scenarioMeta
		// knows; a recorded key it doesn't know (an ArkhamCards location id) is left out.
		const order = scenarioOrder(family, log, mergeReturnTo);
		const orderIndex = new Map(order.map((id, i) => [id, i]));
		const known = new Set(familyScenarioMeta(family, mergeReturnTo).map((m) => m.id));
		const names = familyScenarioNames(family, mergeReturnTo);
		const recorded = [...xp.keys(), ...withChoice].filter((id) => known.has(id));
		const scenarios: ScenarioXpStat[] = [...new Set([...order, ...recorded])]
			.sort(
				(a, b) =>
					(orderIndex.get(a) ?? Number.MAX_SAFE_INTEGER) -
					(orderIndex.get(b) ?? Number.MAX_SAFE_INTEGER)
			)
			.map((scenario) => {
				const x = xp.get(scenario);
				return {
					scenario,
					name: scenarioDisplayName(scenario, names, orderIndex),
					best: x?.best ?? 0,
					total: x?.total ?? 0,
					bestByDifficulty: x?.byDifficulty ?? {},
					bestCampaignId: x?.bestCampaignId ?? null
				};
			});
		out.push({ family, name: log.db.name, scenarios });
	}
	return out;
}
