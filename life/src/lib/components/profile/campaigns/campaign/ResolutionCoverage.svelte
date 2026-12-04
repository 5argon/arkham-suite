<!-- @component Every scenario's first-choice resolutions, lit when reached. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import type { CampaignScenarios } from '$lib/campaign/stats/scenario-stats';
	import { WidgetTable, widgetTableCell } from '$lib/components/profile/_primitives';
	import ResolutionChips from './ResolutionChips.svelte';
	import ScenarioNameCell from './ScenarioNameCell.svelte';

	let { scenarios }: { scenarios: CampaignScenarios | null } = $props();

	// Interludes and setup scenarios have no resolutions.
	const rows = $derived((scenarios?.scenarios ?? []).filter((s) => s.resolutions.length > 0));
</script>

<div>
	<p
		class="text-primary-700 dark:text-primary-300 mb-3 text-sm [&_b]:text-black dark:[&_b]:text-white"
	>
		{@html m.campaign_resolution_coverage_summary({
			visited: Number(scenarios?.resolutionsVisited ?? 0),
			total: Number(scenarios?.resolutionsTotal ?? 0)
		})}
	</p>
	<WidgetTable
		columns={[
			{ label: m.campaign_resolution_coverage_col_scenario() },
			{ label: m.campaign_resolution_coverage_col_resolutions() }
		]}
		{rows}
		key={(sc) => sc.scenario}
	>
		{#snippet row(sc)}
			<ScenarioNameCell scenarioId={sc.scenario} name={sc.name} muted />
			<td class={widgetTableCell}>
				<ResolutionChips
					ids={sc.resolutions}
					visited={new Set(sc.visited)}
					tallies={sc.tallies}
					verdicts={sc.verdicts}
				/>
			</td>
		{/snippet}
	</WidgetTable>
</div>
