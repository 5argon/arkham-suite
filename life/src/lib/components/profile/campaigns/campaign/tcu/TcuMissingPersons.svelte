<!-- @component The four missing persons in a table: how often their trail was picked up and how they were lost at the estate, each count opening its campaigns; and the achievement for saving them all. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';
	import { cardByCode } from '$lib/card-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import { CardLine } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();

	const FATES: [string, () => string][] = [
		['taken_by_the_watcher', m.campaign_tcu_fate_taken_by_the_watcher],
		['claimed_by_specters', m.campaign_tcu_fate_claimed_by_specters],
		['disappeared_into_the_mist', m.campaign_tcu_fate_disappeared_into_the_mist],
		['pulled_into_the_spectral_realm', m.campaign_tcu_fate_pulled_into_the_spectral_realm]
	];
	const persons = $derived(tcu?.missingPersons ?? []);
	const columns = [
		{ label: m.campaign_tcu_persons_col_person() },
		{ label: m.campaign_tcu_persons_col_trail(), align: 'right' as const },
		...FATES.map(([, label]) => ({ label: label(), align: 'right' as const }))
	];
</script>

<div class="space-y-4">
	{#if persons.some((p) => p.any)}
		<WidgetTable {columns} rows={persons} key={(p) => p.code}>
			{#snippet row(p)}
				{@const card = cardByCode(p.code)}
				{@const name = card?.name ?? p.code}
				<td class="{widgetTableCell} align-middle">
					{#if card}<CardLine {card} hideQuantity />{:else}{name}{/if}
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={p.trail} label="{name} — {m.campaign_tcu_persons_col_trail()}" />
				</td>
				{#each FATES as [fate, label] (fate)}
					<td class="{widgetTableCell} text-right align-middle tabular-nums">
						<TimesCount
							tally={p.fates.find((f) => f.fate === fate)?.plays}
							label="{name} — {label()}"
						/>
					</td>
				{/each}
			{/snippet}
		</WidgetTable>
	{:else}
		<WidgetEmpty>{m.campaign_tcu_persons_empty()}</WidgetEmpty>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['case_closed'])} />
</div>
