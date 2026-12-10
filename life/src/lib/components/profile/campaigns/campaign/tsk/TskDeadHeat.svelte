<!-- @component Dead Heat: civilians rescued vs slain, the plays with the fewest slain per difficulty, and the best run at each player count. -->
<script lang="ts">
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import type {
		CampaignTsk,
		DeadHeatBestRun,
		TskRankedPlay
	} from '$lib/campaign/campaigns/tsk/profile';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		COUNT_ACCENT,
		COUNT_MUTED,
		SectionLabel,
		StatNumbers,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import TskScenarioInfo from './TskScenarioInfo.svelte';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const dh = $derived(tsk?.deadHeat ?? null);
	const tables = $derived(
		dh && !ctx.logOnly
			? [
					{
						id: 'net',
						title: m.campaign_tsk_deadheat_best_net_title(),
						score: m.campaign_tsk_deadheat_col_net(),
						rows: dh.bestByNet
					},
					{
						id: 'double',
						title: m.campaign_tsk_deadheat_best_double_title(),
						score: m.campaign_tsk_deadheat_col_double(),
						rows: dh.bestByDouble
					}
				].filter((t) => t.rows.length)
			: []
	);
	const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
</script>

{#snippet row(r: DeadHeatBestRun)}
	<td class="{widgetTableCell} font-semibold text-black tabular-nums dark:text-white">
		<PlayerCount players={r.players} />
	</td>
	<td class="{widgetTableCell} text-primary-500 tabular-nums">{r.civilians}</td>
	<td class="{widgetTableCell} {COUNT_ACCENT} tabular-nums">{r.rescued}</td>
	<td class="{widgetTableCell} {COUNT_MUTED} tabular-nums">{r.slain}</td>
	<td
		class="{widgetTableCell} tabular-nums {r.score > 0
			? `${COUNT_ACCENT} font-semibold`
			: 'text-primary-400'}"
	>
		{signed(r.score)}
	</td>
{/snippet}

<TskScenarioInfo blob={tsk} {ctx}>
	{#snippet stats()}
		{#if dh}
			<StatNumbers
				logOnly={ctx.logOnly}
				rows={[
					{
						nonLog: true,
						stats: [
							{ tally: dh.rescuedOverSlain, label: m.campaign_tsk_deadheat_rescued_over_slain() },
							{
								tally: dh.rescuedOverDoubleSlain,
								label: m.campaign_tsk_deadheat_rescued_over_double()
							},
							{ tally: dh.slainOverRescued, label: m.campaign_tsk_deadheat_slain_over_rescued() },
							{
								tally: dh.slainOverDoubleRescued,
								label: m.campaign_tsk_deadheat_slain_over_double()
							}
						]
					},
					[{ tally: dh.loversReunited, label: m.campaign_tsk_deadheat_lovers_reunited() }]
				]}
			/>
		{/if}
	{/snippet}
	<!-- Civilians are Extra answers, left out under log-only. -->
	{#if dh && !ctx.logOnly && dh.fewestSlain.some((d) => d.plays.length > 0)}
		<RankedPlaysTable
			top={dh.fewestSlain}
			heading={m.campaign_tsk_deadheat_fewest_slain()}
			scoreLabel={m.campaign_tsk_deadheat_col_slain()}
			extraLabel={m.campaign_tsk_deadheat_col_rescued()}
		>
			{#snippet extra(p)}<span class="{COUNT_ACCENT} tabular-nums"
					>{(p as TskRankedPlay).rescued ?? '—'}</span
				>{/snippet}
		</RankedPlaysTable>
	{/if}
	{#each tables as t (t.id)}
		<div>
			<SectionLabel>{t.title}</SectionLabel>
			<WidgetTable
				columns={[
					{ label: m.campaign_tsk_deadheat_col_players() },
					{ label: m.campaign_tsk_deadheat_col_total() },
					{ label: m.campaign_tsk_deadheat_col_rescued() },
					{ label: m.campaign_tsk_deadheat_col_slain() },
					{ label: t.score }
				]}
				rows={t.rows}
				key={(r) => r.players}
				{row}
			/>
		</div>
	{/each}
</TskScenarioInfo>
