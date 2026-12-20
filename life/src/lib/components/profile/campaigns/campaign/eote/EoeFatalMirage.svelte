<!-- @component Fatal Mirage: how many times each campaign returned to it, and the plays that banished the most memories per difficulty. -->
<script lang="ts">
	import type { CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const runs = $derived(eoe?.fatalMiragePlayCounts);
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			empty={m.campaign_eote_fatal_empty()}
			rows={[
				[
					{ tally: runs?.once, label: m.campaign_eote_fatal_played_once() },
					{ tally: runs?.twice, label: m.campaign_eote_fatal_played_twice() },
					{ tally: runs?.thrice, label: m.campaign_eote_fatal_played_thrice() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={eoe?.mostBanished ?? []}
		heading={m.campaign_eote_fatal_most_banished()}
		scoreLabel={m.campaign_eote_fatal_banished_col()}
	/>
</ScenarioInfo>
