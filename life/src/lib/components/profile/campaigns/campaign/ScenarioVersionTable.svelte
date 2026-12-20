<!-- @component A scenario's per-version table, built from its version axis in version-stats.ts. -->
<script lang="ts">
	import {
		scenarioVersions,
		toVersionRow,
		versionFromLog
	} from '$lib/campaign/stats/version-stats';
	import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
	import { isVictoryDisplay } from '$lib/campaign/utils/scenario-reward';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import VersionBreakdown from './VersionBreakdown.svelte';

	let {
		ctx,
		label,
		accent,
		resolutionIds,
		title,
		versionLabel,
		include,
		fromLog,
		showSucceedFailed = false,
		showPlays = false,
		showXp = false
	}: {
		ctx: WidgetContext;
		label: (version: string) => string;
		accent?: (version: string) => string | undefined;
		/** The resolutions reachable in a version; defaults to every resolution of the scenario. */
		resolutionIds?: (version: string) => string[];
		title?: string;
		/** The first column's header; "Version" by default. */
		versionLabel?: string;
		/** Only the versions it keeps, for a scenario split along more than one axis. */
		include?: (version: string) => boolean;
		/** Whether these rows survive log-only mode; by default, whether every axis of the scenario does. */
		fromLog?: boolean;
		showSucceedFailed?: boolean;
		showPlays?: boolean;
		showXp?: boolean;
	} = $props();

	const id = $derived(ctx.scenario ?? '');
	const stat = $derived(ctx.scenarios?.scenarios.find((s) => s.scenario === id) ?? null);
	// The scenario record's list includes a combined Return-to version's extra resolutions.
	const allResolutions = $derived(
		stat?.resolutions.length ? stat.resolutions : (scenarioMeta(ctx.family, id)?.resolutions ?? [])
	);
	const rows = $derived(
		scenarioVersions(ctx.scenarios, id)
			.stats.filter((vs) => !include || include(vs.value))
			.map((vs) =>
				toVersionRow(vs, {
					label: label(vs.value),
					accent: accent?.(vs.value),
					resolutionIds: resolutionIds?.(vs.value) ?? allResolutions,
					verdicts: stat?.verdicts ?? null
				})
			)
	);
</script>

{#if rows.length}
	<VersionBreakdown
		{rows}
		{title}
		{versionLabel}
		{showSucceedFailed}
		{showPlays}
		{showXp}
		victoryDisplay={isVictoryDisplay(ctx.family, id)}
		logOnly={ctx.logOnly}
		versionFromLog={fromLog ?? versionFromLog(id)}
	/>
{/if}
