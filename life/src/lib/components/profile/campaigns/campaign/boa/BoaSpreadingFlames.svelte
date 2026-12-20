<!-- @component Spreading Flames: whether Miskatonic University was saved or burned. -->
<script lang="ts">
	import type { CampaignBoa } from '$lib/campaign/campaigns/boa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: boa, ctx }: CampaignWidgetProps<CampaignBoa> = $props();

	const f = $derived(boa?.spreadingFlames);
	const reached = $derived(!!f && f.saved.total + f.burned.total > 0);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_boa_flames_empty()}>
	{#snippet stats()}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_boa_university_heading(),
					keepEmpty: true,
					stats: [
						{ tally: f?.saved, label: m.campaign_boa_university_saved() },
						{ tally: f?.burned, label: m.campaign_boa_university_burned() }
					]
				}
			]}
		/>
	{/snippet}
</ScenarioInfo>
