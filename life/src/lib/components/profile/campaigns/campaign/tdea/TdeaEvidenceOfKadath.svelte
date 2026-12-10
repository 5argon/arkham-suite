<!-- @component Evidence of Kadath: the plays that brought the most Evidence to Where the Gods Dwell, per difficulty. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';

	let { blob: tdea }: CampaignWidgetProps<CampaignTdea> = $props();
</script>

<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
<RankedPlaysTable
	top={tdea?.mostEvidence ?? []}
	heading={m.campaign_tdea_evidence_most()}
	scoreLabel={m.campaign_tdea_evidence_col()}
/>
