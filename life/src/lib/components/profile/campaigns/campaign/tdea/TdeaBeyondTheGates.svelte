<!-- @component Beyond the Gates of Sleep: times the investigators strayed from the path. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			rows={[
				[{ tally: tdea?.beyondGates.strayedFromPath, label: m.campaign_tdea_gates_strayed() }]
			]}
		/>
	{/snippet}
</ScenarioInfo>
