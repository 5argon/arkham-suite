<!-- @component Beyond the Gates of Sleep: times the investigators strayed from the path and kept to it, how it went with the Zoogs, and Randolph Carter's rescue. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();
	const g = $derived(tdea?.beyondGates);
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_tdea_gates_path_heading(),
					stats: [
						{ tally: g?.strayedFromPath, label: m.campaign_tdea_gates_strayed() },
						{ tally: g?.keptToPath, label: m.campaign_tdea_gates_kept() }
					]
				},
				{
					heading: m.campaign_tdea_gates_zoogs_heading(),
					stats: [
						{ tally: g?.parleyedWithZoogs, label: m.campaign_tdea_gates_parleyed() },
						{ tally: g?.catsCollectedTribute, label: m.campaign_tdea_gates_tribute() }
					]
				},
				[{ tally: g?.savedByRandolph, label: m.campaign_tdea_gates_saved() }]
			]}
		/>
	{/snippet}
</ScenarioInfo>
