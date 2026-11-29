<!-- @component Into the Maelstrom: the resolution reached, the flood's outcome and, behind the secret ending, Agent Harper's mission. -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const LABEL: Record<string, () => string> = {
		escaped: m.campaign_tic_itm_escaped,
		flooded: m.campaign_tic_itm_flooded
	};
	const f = $derived(tic?.finale);
	const endings = $derived(labelledEndings(f?.endings, LABEL));
	const rows = $derived([
		{
			heading: m.campaign_tic_itm_flood_heading(),
			stats: [
				{ tally: f?.plotThwarted, label: m.campaign_tic_itm_thwarted() },
				{ tally: f?.floodBegun, label: m.campaign_tic_itm_flood() }
			]
		},
		{
			heading: m.campaign_tic_itm_harper_heading(),
			stats: [
				{ tally: f?.harperComplete, label: m.campaign_tic_itm_harper_complete() },
				{ tally: f?.richesLost, label: m.campaign_tic_itm_riches_lost() },
				{ tally: f?.harperCompleteCost, label: m.campaign_tic_itm_harper_cost() },
				{ tally: f?.richesDestroyed, label: m.campaign_tic_itm_riches_destroyed() }
			]
		}
	]);
	const reached = $derived(
		endings.some((e) => e.tally.total > 0) || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tic_itm_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} heading={m.campaign_endings_heading()} />
		<StatNumbers {rows} />
	{/snippet}
</ScenarioInfo>
