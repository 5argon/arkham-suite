<!-- @component The mementos in a table: how many plays discovered each, hovering per difficulty and opening its campaigns; and the achievement for discovering them all. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		SectionLabel,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	const rows = $derived(
		(tcu?.mementos ?? []).map((mem) => ({
			...mem,
			label: logText(mem.returnTo ? 'rttcu' : 'tcu', `mementos.${mem.id}`)
		}))
	);
	const columns = [
		{ label: m.campaign_tcu_mementos_col_memento() },
		{ label: m.campaign_tcu_mementos_col_found(), align: 'right' as const }
	];
</script>

<div class="space-y-4">
	{#if tcu?.mementosCount}
		<div>
			<SectionLabel
				variant="heading"
				align="center"
				sub={m.campaign_count_of({ shown: tcu.mementosCount, total: rows.length })}
			>
				{m.campaign_tcu_mementos_coverage()}
			</SectionLabel>
			<WidgetTable {columns} {rows} key={(r) => r.id}>
				{#snippet row(r)}
					<td
						class="{widgetTableCell} {r.found.total
							? 'text-black dark:text-white'
							: 'text-primary-400'}">{r.label}</td
					>
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={r.found} label={r.label} />
					</td>
				{/snippet}
			</WidgetTable>
		</div>
	{:else}
		<WidgetEmpty>{m.campaign_tcu_mementos_empty()}</WidgetEmpty>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['member_these'])} />
</div>
