<!-- @component The Last King: the Reality's Shadow fork, the guests interviewed and slain there, and the plays that slew the most guests per difficulty. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import PtcVipGrid from './PtcVipGrid.svelte';

	let { blob: ptc, ctx }: CampaignWidgetProps<CampaignPtc> = $props();
	const lk = $derived(ptc?.lastKing);
	const groups = $derived([
		{
			heading: m.campaign_ptc_lastking_interlude(),
			stats: [
				{ tally: lk?.fledParty, label: m.campaign_ptc_lastking_fled() },
				{ tally: lk?.intrudedMeeting, label: m.campaign_ptc_lastking_intruded() },
				{ tally: lk?.slayedMonsters, label: m.campaign_ptc_lastking_slayed() }
			]
		}
	]);
	const slain = $derived(ctx.logOnly ? null : (lk?.slainVips ?? null));
	const hasVips = $derived(
		!!ptc && Object.keys(ptc.vipsInterviewed).length + Object.keys(slain ?? {}).length > 0
	);
	const hasData = $derived(hasVips || groups.some((g) => g.stats.some((s) => s.tally?.total)));
</script>

<ScenarioInfo {ctx} empty={hasData ? null : m.campaign_ptc_lastking_empty()}>
	{#snippet stats()}
		<StatNumbers rows={groups} logOnly={ctx.logOnly} />
		{#if ptc && hasVips}
			<PtcVipGrid
				interviewed={ptc.vipsInterviewed}
				{slain}
				slainLabel={m.campaign_ptc_lastking_slain_heading()}
			/>
		{/if}
		{#if !ctx.logOnly && slain && Object.keys(slain).length}
			<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
			<RankedPlaysTable
				top={lk?.mostSlain ?? []}
				heading={m.campaign_ptc_lastking_most_slain()}
				scoreLabel={m.campaign_ptc_lastking_most_slain_col()}
				cardsLabel={m.campaign_ptc_lastking_most_slain_who()}
			/>
		{/if}
	{/snippet}
</ScenarioInfo>
