<!-- @component Disappearance at the Twilight Estate: the missing persons who disappeared into the mist (only they can be found alive later) and the campaigns with any, and the plays that left the most pieces of evidence behind per difficulty. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	const d = $derived(tcu?.disappearance);
</script>

<ScenarioInfo {ctx} plays={d?.played ?? null}>
	{#snippet stats()}
		<StatNumbers
			rows={[
				[
					{ value: d?.intoTheMist ?? 0, label: m.campaign_tcu_disappearance_mist() },
					{ tally: d?.anyIntoTheMist, label: m.campaign_tcu_disappearance_mist_campaigns() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={d?.mostEvidence ?? []}
		heading={m.campaign_tcu_disappearance_evidence_heading()}
		scoreLabel={m.campaign_tcu_disappearance_evidence_col()}
	/>
</ScenarioInfo>
