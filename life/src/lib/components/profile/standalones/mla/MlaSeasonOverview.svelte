<!-- @component A Major League Arkham season at a glance: every round with its MLA runs and best score, beside the best ghost score (a league team's own) and the place it would take among them when the profile shows them. -->
<script lang="ts">
	import type { MajorLeagueArkhamSeason } from '$lib/campaign/mla/major-league-arkham';
	import { mlaLeagueBest, mlaRound } from '$lib/campaign/mla/mla-rounds';
	import {
		ScenarioSetIcon,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		season,
		data,
		teams
	}: {
		season: number;
		data: MajorLeagueArkhamSeason | null;
		/** Set the league teams' best beside. */
		teams: boolean;
	} = $props();

	const rows = $derived(
		(data?.rounds ?? []).map((r) => ({
			stat: r,
			round: mlaRound(season, r.match),
			league: mlaLeagueBest(season, r.match).total
		}))
	);

	const columns = $derived<WidgetTableColumn[]>([
		{ label: m.standalones_mla_round() },
		{ label: m.standalones_mla_runs(), align: 'right' },
		{ label: m.standalones_mla_best_score(), align: 'right' },
		...(teams
			? [
					{ label: m.standalones_mla_ghost_best(), align: 'right' as const },
					{ label: m.standalones_mla_ghost_place(), align: 'right' as const }
				]
			: [])
	]);
</script>

<WidgetTable {columns} {rows} key={(r) => r.stat.match}>
	{#snippet row(r)}
		<td class={widgetTableCell}>
			<span class="flex items-center gap-2">
				<span class="text-primary-600 dark:text-primary-300 shrink-0 text-lg leading-none">
					<ScenarioSetIcon scenarioId={r.round?.scenario} />
				</span>
				<span class="min-w-0">
					<span class="block font-semibold text-black dark:text-white"
						>{r.round?.name ?? r.stat.match}</span
					>
					<span class="text-primary-500 block text-xs">{r.round?.scenarioName}</span>
				</span>
			</span>
		</td>
		<td
			class="{widgetTableCell} text-right tabular-nums {r.stat.plays
				? 'text-black dark:text-white'
				: 'text-primary-400'}">{r.stat.plays || '-'}</td
		>
		<td
			class="{widgetTableCell} text-right tabular-nums {r.stat.best.length
				? 'font-semibold text-black dark:text-white'
				: 'text-primary-400'}">{r.stat.best[0]?.score ?? '-'}</td
		>
		{#if teams}
			<td class="{widgetTableCell} text-primary-500 text-right tabular-nums">{r.league ?? '-'}</td>
			<td class="{widgetTableCell} text-right text-black tabular-nums dark:text-white">
				{#if r.stat.leagueRank !== null}
					{r.stat.leagueRank}<span class="text-primary-400">/{r.stat.leaguePlaces}</span>
				{:else}
					<span class="text-primary-400">-</span>
				{/if}
			</td>
		{/if}
	{/snippet}
</WidgetTable>
