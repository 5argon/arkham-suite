<!-- @component Into the Maelstrom: the ending each play reached, from the best (Agent Harper's act in the victory display after the alignment was shattered) to the flooded Earth. -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const LABEL: Record<string, () => string> = {
		harper_complete: m.campaign_tic_itm_harper_complete,
		riches_lost: m.campaign_tic_itm_riches_lost,
		thwarted: m.campaign_tic_itm_thwarted,
		harper_cost: m.campaign_tic_itm_harper_cost,
		riches_destroyed: m.campaign_tic_itm_riches_destroyed,
		flooded: m.campaign_tic_itm_flooded
	};
	const endings = $derived(labelledEndings(tic?.finale.endings, LABEL));
	const reached = $derived(endings.some((e) => e.tally.total > 0));
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tic_itm_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
	{/snippet}
</ScenarioInfo>
