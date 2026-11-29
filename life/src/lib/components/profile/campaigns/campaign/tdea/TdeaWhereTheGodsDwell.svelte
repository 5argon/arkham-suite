<!-- @component Where the Gods Dwell: the resolution reached, what the dreamers did after it, and what was learned along the way. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();

	const LABEL: Record<string, () => string> = {
		banished: m.campaign_tdea_gods_banished,
		escaped: m.campaign_tdea_gods_escaped,
		invasion: m.campaign_tdea_gods_invasion
	};
	const g = $derived(tdea?.whereTheGodsDwell);
	const endings = $derived(labelledEndings(g?.endings, LABEL));
	const rows = $derived([
		{
			heading: m.campaign_tdea_gods_victory_heading(),
			stats: [{ tally: g?.awoke, label: m.campaign_tdea_gods_awoke() }]
		},
		{
			heading: m.campaign_tdea_gods_bittersweet_heading(),
			stats: [
				{ tally: g?.stayedForever, label: m.campaign_tdea_gods_stayed() },
				{ tally: g?.traveledMonastery, label: m.campaign_tdea_gods_monastery() }
			]
		},
		{
			heading: m.campaign_tdea_gods_details_heading(),
			stats: [
				{ tally: g?.knowAnotherPath, label: m.campaign_tdea_gods_another_path() },
				{ tally: g?.grandDesign, label: m.campaign_tdea_gods_grand_design() }
			]
		}
	]);
	const reached = $derived(
		endings.some((e) => e.tally.total > 0) || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tdea_gods_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} heading={m.campaign_endings_heading()} />
		<StatNumbers {rows} />
	{/snippet}
</ScenarioInfo>
