import {
	scenarioVersions,
	toVersionRow,
	versionFromLog,
	type VersionRow
} from '$lib/campaign/stats/version-stats';
import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
import { highscoreOf } from '$lib/campaign/utils/scenario-reward';
import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';

/** The passport's version table has rows to show in this mode. */
export function hasVersionTable(ctx: WidgetContext): boolean {
	const scenario = ctx.scenario ?? '';
	return (
		scenarioVersions(ctx.scenarios, scenario).hasPlays && (!ctx.logOnly || versionFromLog(scenario))
	);
}

/** Version table rows of the passport's scenario, for a `VersionBreakdown` that needs its own column
 *  header or only some of the scenario's versions. */
export function versionRows(
	ctx: WidgetContext,
	opts: {
		label: (version: string) => string;
		resolutionIds?: (version: string) => string[];
		only?: (version: string) => boolean;
	}
): VersionRow[] {
	const scenario = ctx.scenario ?? '';
	const stat = ctx.scenarios?.scenarios.find((s) => s.scenario === scenario);
	const verdicts = stat?.verdicts ?? null;
	// The scenario record's list includes a combined Return-to version's extra resolutions.
	const all = stat?.resolutions.length
		? stat.resolutions
		: (scenarioMeta(ctx.family, scenario)?.resolutions ?? []);
	return scenarioVersions(ctx.scenarios, scenario)
		.stats.filter((vs) => opts.only?.(vs.value) ?? true)
		.map((vs) =>
			toVersionRow(vs, {
				label: opts.label(vs.value),
				resolutionIds: opts.resolutionIds?.(vs.value) ?? all,
				verdicts
			})
		);
}

/** One row per part of a scenario told in parts, each from that part's own scenario record; a part
 *  never played still gets its row. */
export function partRows(
	ctx: WidgetContext,
	parts: readonly { scenario: string; label: string }[]
): VersionRow[] {
	return parts.map(({ scenario, label }) => {
		const stat = ctx.scenarios?.scenarios.find((s) => s.scenario === scenario);
		return {
			id: scenario,
			label,
			plays: stat?.plays ?? null,
			succeed: stat?.succeed ?? null,
			failed: stat?.failed ?? null,
			resolutionIds: stat?.resolutions.length
				? stat.resolutions
				: (scenarioMeta(ctx.family, scenario)?.resolutions ?? []),
			reached: new Set(Object.keys(stat?.tallies ?? {})),
			tallies: stat?.tallies ?? null,
			verdicts: stat?.verdicts ?? null,
			vpBest: highscoreOf(stat),
			vpByDifficulty: stat?.bestByDifficulty,
			vpCampaignId: stat?.bestCampaignId ?? null
		};
	});
}
