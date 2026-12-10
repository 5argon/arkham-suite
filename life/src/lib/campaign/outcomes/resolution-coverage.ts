/**
 * Which of each scenario's first-choice resolutions the player reached across all plays: the Extra
 * tab's resolution, else the one the log names. A play whose log only narrows the resolution down
 * lights none, but counts as succeeded or failed when every candidate agrees.
 */
import type { CampaignRecord } from '../records/campaign-record';
import { narrowedVerdict } from '../records/log-resolutions';
import { familyScenarioMeta, recordsByFamily } from '../records/campaign-family';
import { difficultyOf } from '../records/play';
import { scenarioVerdicts } from '../utils/scenario-meta';
import { playScenarioVerdict } from './clear-status';
import { bumpTally, emptyTally, ensureTally, type Tally } from '../utils/tally';

export interface ScenarioResolutionCoverage {
	scenario: string;
	/** Every first-choice resolution id, in book order. */
	all: string[];
	visited: string[];
	/** Reached resolutions only. */
	tallies: Record<string, Tally>;
	/** Plays that reached a resolution campaign-data classifies as a win / loss, or whose log narrows
	 *  to ones that all win / all lose; absent when none did. Neutral and unclassified resolutions
	 *  count toward neither. */
	succeed: Tally | null;
	failed: Tally | null;
}
export interface CampaignResolutionCoverage {
	family: string;
	name: string;
	scenarios: ScenarioResolutionCoverage[];
	visitedCount: number;
	totalCount: number;
}

export function buildResolutionCoverage(
	records: CampaignRecord[],
	mergeReturnTo = true
): CampaignResolutionCoverage[] {
	const out: CampaignResolutionCoverage[] = [];
	for (const [family, { log, recs }] of recordsByFamily(records, mergeReturnTo)) {
		const byScenario = new Map<string, Record<string, Tally>>();
		for (const rec of recs) {
			const tier = difficultyOf(rec);
			for (const [scenario, resolution] of Object.entries(rec.scenarioResolutions ?? {})) {
				let reached = byScenario.get(scenario);
				if (!reached) byScenario.set(scenario, (reached = {}));
				bumpTally(ensureTally(reached, resolution), { difficulty: tier, rec });
			}
		}

		const scenarios: ScenarioResolutionCoverage[] = [];
		let visitedCount = 0;
		let totalCount = 0;
		for (const sm of familyScenarioMeta(family, mergeReturnTo)) {
			const all = sm.resolutions ?? [];
			if (!all.length) continue;
			const reached = byScenario.get(sm.id) ?? {};
			const verdicts = scenarioVerdicts(sm);
			const visited = all.filter((r) => reached[r]);
			let succeed: Tally | null = null;
			let failed: Tally | null = null;
			for (const rec of recs) {
				const resolution = rec.scenarioResolutions?.[sm.id];
				const verdict = resolution
					? playScenarioVerdict(rec, sm.id, resolution, verdicts)
					: narrowedVerdict(rec, sm.id, verdicts);
				if (verdict === 'win')
					bumpTally((succeed ??= emptyTally()), { difficulty: difficultyOf(rec), rec });
				else if (verdict === 'loss')
					bumpTally((failed ??= emptyTally()), { difficulty: difficultyOf(rec), rec });
			}
			scenarios.push({
				scenario: sm.id,
				all,
				visited,
				tallies: Object.fromEntries(visited.map((r) => [r, reached[r]])),
				succeed,
				failed
			});
			visitedCount += visited.length;
			totalCount += all.length;
		}
		if (scenarios.length) {
			out.push({ family, name: log.db.name, scenarios, visitedCount, totalCount });
		}
	}
	return out;
}
