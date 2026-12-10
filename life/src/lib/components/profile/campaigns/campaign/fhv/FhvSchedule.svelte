<!-- @component The three days: areas surveyed, whether the two night scenarios were played with the skip-both achievement, and the Day/Night slot each day scenario took. -->
<script lang="ts">
	import { FHV_AREAS, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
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
	import { fhvAreaName, fhvSlotLabels } from './fhv-labels';

	let { blob: fhv, ctx }: CampaignWidgetProps<CampaignFhv> = $props();

	const schedule = $derived(fhv?.schedule);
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
	const slotRows = $derived(
		schedule && !ctx.logOnly
			? Object.entries(schedule.playedOn).map(([scenario, slots]) => ({
					scenario,
					slots: fhvSlotLabels(scenario, slots).join(' · ')
				}))
			: []
	);
	const columns = [
		{ label: m.campaign_fhv_matrix_col_scenario() },
		{ label: m.campaign_fhv_matrix_col_slot(), align: 'right' as const }
	];
</script>

{#if surveyed || nights.some((s) => s.tally.total > 0)}
	<div class="space-y-4">
		{#if surveyed}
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
		{#if slotRows.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_fhv_matrix_heading()}</SectionLabel
				>
				<WidgetTable {columns} rows={slotRows} key={(r) => r.scenario}>
					{#snippet row(r)}
						<ScenarioNameCell scenarioId={r.scenario} name={scenarioName('fhv', r.scenario)} />
						<td class="{widgetTableCell} text-primary-500 text-right">{r.slots}</td>
					{/snippet}
				</WidgetTable>
			</div>
		{/if}
		<WidgetAchievements achievements={achievementsOf(ctx, ['colour_outside_the_lines'])} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_schedule_empty()}</WidgetEmpty>
{/if}
