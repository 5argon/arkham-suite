<!-- @component In Too Deep: the plays that recovered all four of its memories, and whether the investigators reached their vehicles or Innsmouth was consumed by the tide. -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { allMemoriesGroup } from './tic-tiles';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const d = $derived(tic?.inTooDeep);
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			empty={m.campaign_tic_itd_empty()}
			rows={[
				allMemoriesGroup(tic, ctx),
				[
					{ tally: d?.safe, label: m.campaign_tic_itd_safe() },
					{ tally: d?.consumed, label: m.campaign_tic_itd_consumed() }
				]
			]}
		/>
	{/snippet}
</ScenarioInfo>
