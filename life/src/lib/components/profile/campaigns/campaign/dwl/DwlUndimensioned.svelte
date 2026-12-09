<!-- @component Undimensioned and Unseen: whether the townsfolk were calmed, and the plays with the fewest broods escaped per difficulty. -->
<script lang="ts">
	import type { CampaignDwl } from '$lib/campaign/campaigns/dwl';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			empty={m.campaign_dwl_broods_empty()}
			rows={[
				[
					{ tally: dwl?.townsfolk.calmed, label: m.campaign_dwl_townsfolk_calmed() },
					{ tally: dwl?.townsfolk.warned, label: m.campaign_dwl_townsfolk_warned() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={dwl?.fewestBroodsEscaped ?? []}
		heading={m.campaign_dwl_fewest_broods_heading()}
		scoreLabel={m.campaign_dwl_fewest_broods_col()}
	/>
</ScenarioInfo>
