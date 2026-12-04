<!-- @component Carnevale of Horrors: how many Innocent Revelers each play brought to safety, and how often they were sacrificed. -->
<script lang="ts">
	import type { StandaloneCoh } from '$lib/campaign/standalones/side/bayou-and-carnevale';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { blob }: CampaignWidgetProps<StandaloneCoh> = $props();

	const r = $derived(blob?.revelers);
</script>

<StatNumbers
	empty={m.standalone_coh_revelers_empty()}
	rows={[
		{
			heading: m.standalone_coh_revelers_saved_heading(),
			stats: [
				{ tally: r?.three, label: m.standalone_coh_revelers_three() },
				{ tally: r?.oneOrTwo, label: m.standalone_coh_revelers_one_or_two() }
			]
		},
		{
			heading: m.standalone_coh_revelers_none_heading(),
			stats: [
				{ tally: r?.noneLost, label: m.standalone_coh_revelers_none_lost() },
				{ tally: r?.sacrificed, label: m.standalone_coh_revelers_sacrificed() }
			]
		}
	]}
/>
