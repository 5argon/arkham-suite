<!-- @component Waking Nightmare: whether Dr. Maheswaran joined the investigation, her fate, and how Randolph escaped the hospital. -->
<script lang="ts">
	import type { CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdeb, ctx }: CampaignWidgetProps<CampaignTdeb> = $props();

	const w = $derived(tdeb?.wakingNightmare);
	const r = $derived(tdeb?.shared.randolph);
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			empty={m.campaign_tdeb_waking_empty()}
			rows={[
				{
					heading: m.campaign_tdeb_waking_doctor_heading(),
					stats: [
						{ tally: w?.doctorJoined, label: m.campaign_tdeb_waking_joined() },
						{ tally: w?.doctorStayed, label: m.campaign_tdeb_waking_stayed() }
					]
				},
				{
					heading: m.campaign_tdeb_waking_fate_heading(),
					stats: [
						{ tally: w?.doctorAlive, label: m.campaign_tdeb_waking_alive() },
						{ tally: w?.doctorMissing, label: m.campaign_tdeb_waking_missing() },
						{ tally: w?.doctorFateUnknown, label: m.campaign_tdeb_waking_unknown() }
					]
				},
				{
					heading: m.campaign_tdeb_waking_randolph_heading(),
					stats: [
						{ tally: r?.escapedAlone, label: m.campaign_tdeb_waking_escaped_alone() },
						{ tally: r?.escapedWithInvestigators, label: m.campaign_tdeb_waking_escaped_with() }
					]
				}
			]}
		/>
	{/snippet}
</ScenarioInfo>
