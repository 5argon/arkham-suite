<!-- @component Steps of the Bridge: the plays that reached Weaver of the Cosmos with the fewest Steps per difficulty, and the doom each placed. -->
<script lang="ts">
	import { stepsDoom, type CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';

	let { blob: tdeb }: CampaignWidgetProps<CampaignTdeb> = $props();
</script>

<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
<RankedPlaysTable
	top={tdeb?.fewestSteps ?? []}
	heading={m.campaign_tdeb_steps_fewest()}
	scoreLabel={m.campaign_tdeb_steps_col()}
	extraLabel={m.campaign_tdeb_steps_doom_col()}
>
	{#snippet extra(p)}<span class="text-black tabular-nums dark:text-white"
			>{stepsDoom(p.score)}</span
		>{/snippet}
</RankedPlaysTable>
