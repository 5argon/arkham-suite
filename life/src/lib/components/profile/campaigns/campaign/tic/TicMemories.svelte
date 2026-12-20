<!-- @component The 15 memories as a lit 5 × 3 grid and in a table by the scenario that recovers them, each with its flashback number and how many plays recovered it; the plays that recovered the most with each one's grid, and the achievement for recovering them all. -->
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
	import TicMemoryGrid from './TicMemoryGrid.svelte';
	import { ticFlashback } from './tic-labels';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	/** The memories any play recovered. */
	const lifetime = $derived(
		TIC_MEMORIES.filter((mem) => tic?.memories.each[mem.id]?.total).map((mem) => mem.id)
	);

	const rows = $derived(
		TIC_MEMORIES.map((mem, i) => ({
			...mem,
			first: i === 0 || TIC_MEMORIES[i - 1].scenario !== mem.scenario,
			flashback: ticFlashback(i),
			label: logText('tic', `memories_recovered.${mem.id}`),
			tally: tic?.memories.each[mem.id]
		}))
	);
	const columns = [
		{ label: m.campaign_tic_mem_col_scenario() },
		{ label: m.campaign_tic_mem_col_flashback() },
		{ label: m.campaign_tic_mem_col_memory() },
		{ label: m.campaign_tic_mem_col_recovered(), align: 'right' as const }
	];
</script>

<div class="space-y-4">
	{#if tic?.memories.distinct}
		<div class="flex flex-wrap items-center justify-center gap-6">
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
			<TicMemoryGrid recovered={lifetime} size="h-5 w-5" />
		</div>
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				{#if r.first}
					<ScenarioNameCell scenarioId={r.scenario} name={scenarioName('tic', r.scenario)} />
				{:else}
					<td class={widgetTableCell}></td>
				{/if}
				<td class="{widgetTableCell} text-primary-500 dark:text-primary-300 whitespace-nowrap"
					>{r.flashback}</td
				>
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
			extraLabel={m.campaign_tic_mem_col_grid()}
		>
			{#snippet extra(p)}<TicMemoryGrid recovered={p.items ?? []} />{/snippet}
		</RankedPlaysTable>
	{:else}
		<WidgetEmpty>{m.campaign_tic_mem_empty()}</WidgetEmpty>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['wake_up'])} />
</div>
