<!-- @component The Stranger: the plays that chased him furthest, per difficulty. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';

	let { blob: ptc }: CampaignWidgetProps<CampaignPtc> = $props();
</script>

<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
<RankedPlaysTable
	top={ptc?.mostStrangerMarks ?? []}
	heading={m.campaign_ptc_stranger_proximity_heading()}
	scoreLabel={m.campaign_ptc_stranger_col_marks()}
/>
