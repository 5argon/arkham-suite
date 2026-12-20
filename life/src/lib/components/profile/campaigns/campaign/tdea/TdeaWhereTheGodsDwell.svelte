<!-- @component Where the Gods Dwell: the ending each play reached (banishing Nyarlathotep and waking is the best), the plays that arrived able to face his true shape, and the plays that brought the most Evidence of Kadath per difficulty. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();

	const g = $derived(tdea?.whereTheGodsDwell);
	const endings = $derived(labelledEndings(g?.endings, ctx.family));
	const rows = $derived([
		{
			heading: m.campaign_tdea_gods_details_heading(),
			stats: [
				{ tally: g?.truthAndSilverKey, label: m.campaign_tdea_gods_truth_and_key() },
				{ tally: g?.knowAnotherPath, label: m.campaign_tdea_gods_another_path() }
			]
		}
	]);
	const reached = $derived(
		endings.some((e) => e.tally.total > 0) || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tdea_gods_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		<StatNumbers {rows} />
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={tdea?.mostEvidence ?? []}
		heading={m.campaign_tdea_evidence_most()}
		scoreLabel={m.campaign_tdea_evidence_col()}
	/>
</ScenarioInfo>
