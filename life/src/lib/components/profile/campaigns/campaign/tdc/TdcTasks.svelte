<!-- @component The side tasks in a table (taken, completed) with the Obligations achievement, the plays that completed the most tasks per difficulty, and who took which task. -->
<script lang="ts">
	import { CardLine, CardStrip } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { TDC_TASKS, type CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardLineList,
		FinishDate,
		SectionLabel,
		TimesCount,
		WidgetEmpty,
		WidgetNote,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();

	const dates = profileDates();
	const t = $derived(tdc?.tasks);
	const rows = $derived(
		TDC_TASKS.map(({ id, code }) => ({
			id,
			card: cardByCode(code),
			taken: t?.picked[id],
			completed: t?.completed[id]
		}))
	);
	const columns = [
		{ label: m.campaign_tdc_tasks_col_task() },
		{ label: m.campaign_tdc_tasks_col_taken(), align: 'right' as const },
		{ label: m.campaign_tdc_tasks_col_completed(), align: 'right' as const }
	];
	const anyTaken = $derived(rows.some((r) => r.taken?.total));
	const roster = $derived(ctx.logOnly ? [] : (t?.assignments ?? []));
</script>

{#if anyTaken || roster.length}
	<div class="space-y-4">
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				{@const name = r.card?.name ?? r.id}
				<td class="{widgetTableCell} align-middle">
					{#if r.card}<CardLine card={r.card} hideQuantity />{:else}{name}{/if}
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={r.taken} label="{name} — {m.campaign_tdc_tasks_col_taken()}" />
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={r.completed} label="{name} — {m.campaign_tdc_tasks_col_completed()}" />
				</td>
			{/snippet}
		</WidgetTable>
		<WidgetAchievements achievements={achievementsOf(ctx, ['obligations'])} />
		<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
		<RankedPlaysTable
			top={t?.mostCompleted ?? []}
			heading={m.campaign_tdc_tasks_most_completed()}
			scoreLabel={m.campaign_tdc_tasks_col_completed()}
			cardsLabel={m.campaign_tdc_tasks_col_task()}
		/>
		{#if roster.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_tdc_tasks_roster_heading()}</SectionLabel
				>
				<CardLineList items={roster} align="right">
					{#snippet trailing(a)}
						{@const bearer = a.investigator ? cardByCode(a.investigator) : undefined}
						{@const dated = dates.shown && a.finishDate != null}
						{#if dated || bearer}
							<span class="inline-flex items-center justify-end gap-2">
								{#if dated}<FinishDate ms={a.finishDate} />{/if}
								{#if bearer}<CardStrip card={bearer} />{/if}
							</span>
						{/if}
					{/snippet}
				</CardLineList>
			</div>
		{/if}
	</div>
	<WidgetNote>{m.campaign_tdc_tasks_note()}</WidgetNote>
{:else}
	<WidgetEmpty>{m.campaign_tdc_tasks_empty()}</WidgetEmpty>
{/if}
