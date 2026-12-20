/** How often each standalone scenario was played inside a campaign, per campaign family, from the
 *  standalones recorded in the editor's Extra tab. Names and resolution order come from
 *  campaign-data's `standaloneScenarios()` (ArkhamCards' Side Scenarios). */
import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { recordsByFamily } from '../records/campaign-family';
import { orderResolutions } from '../utils/resolutions';

export interface StandaloneUsageRow {
	scenario: string;
	name: string;
	count: number;
	/** Distinct resolutions reached, in book order. */
	resolutions: string[];
}
export interface CampaignStandaloneUsage {
	family: string;
	name: string;
	standalones: StandaloneUsageRow[];
	totalPlays: number;
}

interface CatalogEntry {
	name: string;
	resolutions: string[];
}

function catalog(): Map<string, CatalogEntry> {
	const m = new Map<string, CatalogEntry>();
	for (const s of standaloneScenarios()) {
		m.set(s.scenario, { name: s.name, resolutions: s.resolutions });
	}
	return m;
}

interface Acc {
	count: number;
	resolutions: Set<string>;
}

/** Per-family standalone usage, each family's standalones sorted by use count. */
export function buildStandaloneUsage(
	records: CampaignRecord[],
	mergeReturnTo = true
): CampaignStandaloneUsage[] {
	const cat = catalog();
	const out: CampaignStandaloneUsage[] = [];
	const withStandalones = records.filter((rec) => rec.standalones?.length);
	for (const [family, { log, recs }] of recordsByFamily(withStandalones, mergeReturnTo)) {
		const fam = new Map<string, Acc>();
		for (const rec of recs) {
			for (const s of rec.standalones ?? []) {
				// Only the side-story catalogue's scenarios: an imported record can name others.
				if (!s.standalone || !cat.has(s.standalone)) continue;
				let acc = fam.get(s.standalone);
				if (!acc) {
					acc = { count: 0, resolutions: new Set() };
					fam.set(s.standalone, acc);
				}
				acc.count += 1;
				if (s.resolution) acc.resolutions.add(s.resolution);
			}
		}
		const standalones = [...fam.entries()]
			.map(([scenario, acc]) => {
				const c = cat.get(scenario);
				return {
					scenario,
					name: c?.name ?? scenario,
					count: acc.count,
					resolutions: orderResolutions(acc.resolutions, c?.resolutions ?? [])
				};
			})
			.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
		const totalPlays = standalones.reduce((n, s) => n + s.count, 0);
		out.push({ family, name: log.db.name, standalones, totalPlays });
	}
	return out.sort((a, b) => b.totalPlays - a.totalPlays || a.name.localeCompare(b.name));
}

/** Every family's usage in one tally. */
export function mergeStandaloneUsage(list: CampaignStandaloneUsage[]): StandaloneUsageRow[] {
	const cat = catalog();
	const byScenario = new Map<string, Acc & { name: string }>();
	for (const fam of list) {
		for (const row of fam.standalones) {
			let acc = byScenario.get(row.scenario);
			if (!acc) {
				acc = { count: 0, resolutions: new Set(), name: row.name };
				byScenario.set(row.scenario, acc);
			}
			acc.count += row.count;
			for (const r of row.resolutions) acc.resolutions.add(r);
		}
	}
	return [...byScenario.entries()]
		.map(([scenario, acc]) => ({
			scenario,
			name: acc.name,
			count: acc.count,
			resolutions: orderResolutions(acc.resolutions, cat.get(scenario)?.resolutions ?? [])
		}))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
