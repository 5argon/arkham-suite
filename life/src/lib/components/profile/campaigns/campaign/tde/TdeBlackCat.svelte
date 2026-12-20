<!-- @component The Black Cat: where the companion ended up across both campaigns, the messages it carried in a table, and the achievement it ties to. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		StatNumbers,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { BLACK_CAT_CODE } from './tde-cards';

	let { blob, ctx }: CampaignWidgetProps<CampaignTdea | CampaignTdeb> = $props();

	const c = $derived(blob?.shared.blackCat);
	const rows = $derived<StatGroup[]>([
		{
			heading: m.campaign_tde_cat_ended_heading(),
			stats: [
				{ tally: c?.withDreamQuest, label: m.campaign_tde_cat_with_dream_quest() },
				{ tally: c?.withWebOfDreams, label: m.campaign_tde_cat_with_web_of_dreams() },
				{ tally: c?.abandoned, label: m.campaign_tde_cat_abandoned() },
				{ tally: c?.distrustful, label: m.campaign_tde_cat_distrustful() },
				{ tally: c?.onYourOwn, label: m.campaign_tde_cat_on_your_own() },
				...(c?.unresolved.total
					? [{ tally: c.unresolved, label: m.campaign_tde_cat_unresolved() }]
					: [])
			]
		},
		{
			stats: [
				{ tally: c?.hadHunch, label: m.campaign_tde_cat_hunch() },
				{ tally: c?.searched, label: m.campaign_tde_cat_searched() }
			]
		}
	]);
	const messages = $derived(
		(c?.trail ?? []).map((t) => ({ ...t, label: logText(t.family, t.note) }))
	);
	const columns = [
		{ label: m.campaign_tde_cat_col_message() },
		{ label: m.campaign_tde_cat_col_given(), align: 'right' as const }
	];
	const hasData = $derived(
		messages.length > 0 || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

{#if hasData}
	<div class="@container space-y-4">
		<div class="flex flex-col items-center gap-4 @md:flex-row @md:items-start @md:gap-6">
			<CardThumb code={BLACK_CAT_CODE} size="h-24 w-24" objectTop />
			<div class="w-full flex-1 space-y-4">
				<StatNumbers {rows} />
				{#if messages.length}
					<WidgetTable {columns} rows={messages} key={(r) => r.note}>
						{#snippet row(r)}
							<td class="{widgetTableCell} text-black dark:text-white">{r.label}</td>
							<td class="{widgetTableCell} text-right tabular-nums">
								<TimesCount tally={r.plays} label={r.label} />
							</td>
						{/snippet}
					</WidgetTable>
				{/if}
			</div>
		</div>
		<WidgetAchievements achievements={achievementsOf(ctx, ['beware_black_cat'])} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tde_cat_empty()}</WidgetEmpty>
{/if}
