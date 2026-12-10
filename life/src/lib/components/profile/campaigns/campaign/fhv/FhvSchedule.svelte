<!-- @component The three days: each area scenario by the time it was played and the areas surveyed at each time, whether the two night scenarios were played, and the skip-both achievement. -->
<script lang="ts">
	import { FHV_AREAS, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { fhvAreaName, fhvSlotName } from './fhv-labels';

	let { blob: fhv, ctx }: CampaignWidgetProps<CampaignFhv> = $props();

	/** The five times an area scenario can be played. */
	const TIMES = ['day_1_day', 'day_1_night', 'day_2_day', 'day_2_night', 'day_3_day'];
	/** The night scenarios' only time. */
	const FIXED: Record<string, string> = {
		the_twisted_hollow: 'day_1_night',
		the_longest_night: 'day_2_night'
	};

	const schedule = $derived(fhv?.schedule);
	const timeline = $derived(ctx.logOnly ? [] : (schedule?.timeline ?? []));
	/** The five times, then Night 3 and "time unknown" when a play has them. */
	const times = $derived([
		...TIMES,
		...['day_3_night', 'unknown'].filter((t) => timeline.some((r) => r.times[t]?.played.total))
	]);
	const timeName = (t: string) =>
		t === 'unknown' ? m.campaign_fhv_time_unknown() : fhvSlotName(t);
	/** A cell's count, or nothing where the scenario can't be played at that time. */
	const cell = (
		scenario: string,
		t: string,
		pick: (x: { played: Tally; surveyed: Tally }) => Tally
	) =>
		FIXED[scenario] && FIXED[scenario] !== t
			? null
			: (pick(timeline.find((r) => r.scenario === scenario)?.times[t] ?? emptyTimes) ?? null);
	const emptyTimes = {
		played: { total: 0, byDifficulty: {} },
		surveyed: { total: 0, byDifficulty: {} }
	};
	const timeColumns = $derived(times.map((t) => ({ label: timeName(t), align: 'right' as const })));

	const areaRows = $derived(
		FHV_AREAS.map((a) => ({ id: a, label: fhvAreaName(a), tally: fhv?.areas[a] }))
	);
	const surveyed = $derived(areaRows.some((r) => r.tally?.total));
	const areaColumns = [
		{ label: m.campaign_fhv_area_col() },
		{ label: m.campaign_fhv_area_col_surveyed(), align: 'right' as const }
	];
	const nights = $derived(
		schedule
			? [
					{ tally: schedule.playedTwistedHollow, label: m.campaign_fhv_played_th() },
					{ tally: schedule.playedLongestNight, label: m.campaign_fhv_played_ln() },
					{ tally: schedule.skippedBothNights, label: m.campaign_fhv_skipped_both() }
				]
			: []
	);
	const played = $derived(timeline.some((r) => Object.values(r.times).some((t) => t.played.total)));
</script>

{#if surveyed || played || nights.some((s) => s.tally.total > 0)}
	<div class="space-y-4">
		{#if played}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_fhv_matrix_heading()}</SectionLabel
				>
				<WidgetTable
					columns={[{ label: m.campaign_fhv_matrix_col_scenario() }, ...timeColumns]}
					rows={timeline}
					key={(r) => r.scenario}
				>
					{#snippet row(r)}
						<ScenarioNameCell scenarioId={r.scenario} name={scenarioName('fhv', r.scenario)} />
						{#each times as t (t)}
							{@const tally = cell(r.scenario, t, (x) => x.played)}
							<td class="{widgetTableCell} text-right tabular-nums">
								{#if tally}<TimesCount
										{tally}
										label="{scenarioName('fhv', r.scenario)} · {timeName(t)}"
									/>{/if}
							</td>
						{/each}
					{/snippet}
				</WidgetTable>
			</div>
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_fhv_areas_heading()}</SectionLabel
				>
				<WidgetTable
					columns={[{ label: m.campaign_fhv_area_col() }, ...timeColumns]}
					rows={timeline}
					key={(r) => r.area}
				>
					{#snippet row(r)}
						<td
							class="{widgetTableCell} {fhv?.areas[r.area]?.total
								? 'text-black dark:text-white'
								: 'text-primary-400'}">{fhvAreaName(r.area)}</td
						>
						{#each times as t (t)}
							{@const tally = cell(r.scenario, t, (x) => x.surveyed)}
							<td class="{widgetTableCell} text-right tabular-nums">
								{#if tally}<TimesCount {tally} label="{fhvAreaName(r.area)} · {timeName(t)}" />{/if}
							</td>
						{/each}
					{/snippet}
				</WidgetTable>
			</div>
		{:else if surveyed}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_fhv_areas_heading()}</SectionLabel
				>
				<WidgetTable columns={areaColumns} rows={areaRows} key={(r) => r.id}>
					{#snippet row(r)}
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
			</div>
		{/if}
		<StatNumbers rows={[nights]} />
		<WidgetAchievements achievements={achievementsOf(ctx, ['colour_outside_the_lines'])} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_schedule_empty()}</WidgetEmpty>
{/if}
