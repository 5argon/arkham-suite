<!-- @component The 15 memories in a table by the scenario that recovers them, each with how many plays recovered it; the plays that recovered the most, and the achievement for recovering them all. -->
<script lang="ts">
	import { TIC_MEMORIES, type CampaignTic } from '$lib/campaign/campaigns/tic';
	import { logText, scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const rows = $derived(
		TIC_MEMORIES.map((mem, i) => ({
			...mem,
			first: i === 0 || TIC_MEMORIES[i - 1].scenario !== mem.scenario,
			label: logText('tic', `memories_recovered.${mem.id}`),
			tally: tic?.memories.each[mem.id]
		}))
	);
	const columns = [
		{ label: m.campaign_tic_mem_col_scenario() },
		{ label: m.campaign_tic_mem_col_memory() },
		{ label: m.campaign_tic_mem_col_recovered(), align: 'right' as const }
	];
</script>

<div class="space-y-4">
	{#if tic?.memories.distinct}
		<StatNumbers
			rows={[
				[
					{
						value: tic.memories.distinct,
						of: TIC_MEMORIES.length,
						label: m.campaign_tic_mem_distinct()
					}
				]
			]}
		/>
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				{#if r.first}
					<ScenarioNameCell scenarioId={r.scenario} name={scenarioName('tic', r.scenario)} />
				{:else}
					<td class={widgetTableCell}></td>
				{/if}
				<td
					class="{widgetTableCell} {r.tally?.total
						? 'text-black dark:text-white'
						: 'text-primary-400'}">{r.label}</td
				>
				<td class="{widgetTableCell} text-right tabular-nums">
					<TimesCount tally={r.tally} label={r.label} />
				</td>
			{/snippet}
		</WidgetTable>
		<RankedPlaysTable
			top={tic.memories.mostRecovered}
			heading={m.campaign_tic_mem_most()}
			scoreLabel={m.campaign_tic_mem_most_col()}
		/>
	{:else}
		<WidgetEmpty>{m.campaign_tic_mem_empty()}</WidgetEmpty>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['wake_up'])} />
</div>
