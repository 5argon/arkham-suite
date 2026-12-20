<!-- @component The Wages of Sin: the Watcher's embrace survived, and the plays that unleashed the fewest Heretics per difficulty. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	const w = $derived(tcu?.wagesOfSin);
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers rows={[[{ tally: w?.survivedWatcher, label: m.campaign_tcu_wages_watcher() }]]} />
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={w?.fewestReleased ?? []}
		heading={m.campaign_tcu_wages_heretics()}
		scoreLabel={m.campaign_tcu_wages_dist_count()}
	/>
</ScenarioInfo>
