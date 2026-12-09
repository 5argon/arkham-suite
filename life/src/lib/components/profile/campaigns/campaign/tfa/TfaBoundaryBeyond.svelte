<!-- @component The Boundary Beyond: the plays that knew all six paths and skipped Heart of the Elders, Part 1, Ichtaca's confidence, and the plays that knew the most paths per difficulty. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const b = $derived(tfa?.boundaryBeyond);
</script>

<ScenarioInfo {ctx} showPlays>
	{#snippet stats()}
		<StatNumbers
			rows={[
				[
					{ tally: b?.part1Skipped, label: m.campaign_tfa_boundary_skip() },
					{ tally: b?.ichtacaConfidence, label: m.campaign_tfa_boundary_confidence() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={b?.mostPaths ?? []}
		heading={m.campaign_tfa_boundary_paths()}
		scoreLabel={m.campaign_tfa_boundary_col_paths()}
	/>
</ScenarioInfo>
