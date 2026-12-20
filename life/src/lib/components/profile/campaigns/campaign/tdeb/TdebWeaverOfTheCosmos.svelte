<!-- @component Weaver of the Cosmos: the ending each play reached (the bridge destroyed and then the dreamers' fate, or the bridge completed), what happened along the way, and the plays that arrived with the fewest Steps of the Bridge per difficulty with the doom each placed. -->
<script lang="ts">
	import { stepsDoom, type CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdeb, ctx }: CampaignWidgetProps<CampaignTdeb> = $props();

	const w = $derived(tdeb?.weaver);
	const endings = $derived(labelledEndings(w?.endings, ctx.family));
	const rows = $derived([
		{
			heading: m.campaign_tdeb_weaver_details_heading(),
			stats: [{ tally: w?.trappedInRealm, label: m.campaign_tdeb_weaver_trapped() }]
		}
	]);
	const reached = $derived(
		endings.some((e) => e.tally.total > 0) || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tdeb_weaver_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		<StatNumbers {rows} />
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={tdeb?.fewestSteps ?? []}
		heading={m.campaign_tdeb_steps_fewest()}
		scoreLabel={m.campaign_tdeb_steps_col()}
		extraLabel={m.campaign_tdeb_steps_doom_col()}
	>
		{#snippet extra(p)}<span class="text-black tabular-nums dark:text-white"
				>{stepsDoom(p.score)}</span
			>{/snippet}
	</RankedPlaysTable>
</ScenarioInfo>
