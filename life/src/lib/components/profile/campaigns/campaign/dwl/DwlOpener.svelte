<!-- @component An opening case, split by whether it was played first or second. -->
<script lang="ts">
	import type { CampaignDwl } from '$lib/campaign/campaigns/dwl';

	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';

	let { ctx }: CampaignWidgetProps<CampaignDwl> = $props();

	const labels: Record<string, () => string> = {
		first: m.campaign_dwl_opener_first,
		second: m.campaign_dwl_opener_second
	};
	const played = $derived(hasVersionTable(ctx));
</script>

<ScenarioInfo
	{ctx}
	showPlays
	hideResolutions
	hideVp
	empty={played ? null : m.campaign_dwl_opener_empty()}
>
	{#snippet stats()}
		<ScenarioVersionTable {ctx} label={(v) => labels[v]?.() ?? v} showPlays showXp />
	{/snippet}
</ScenarioInfo>
