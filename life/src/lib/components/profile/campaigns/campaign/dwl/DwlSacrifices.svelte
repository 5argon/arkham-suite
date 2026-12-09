<!-- @component Blood on the Altar: which allies survived or were sacrificed, and Silas Bishop's fate. -->
<script lang="ts">
	import { CardLine } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { DWL_SACRIFICE_ALLIES, type CampaignDwl } from '$lib/campaign/campaigns/dwl';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		COUNT_MUTED,
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();

	const allies = $derived(
		DWL_SACRIFICE_ALLIES.flatMap(({ id, code }) => {
			const card = cardByCode(code);
			const t = dwl?.sacrifices[id];
			return card && t ? [{ id, card, ...t }] : [];
		})
	);
	const hasAllies = $derived(allies.some((a) => a.survived.total || a.sacrificed.total));
	const silas = $derived(dwl?.silas);
	const hasSilas = $derived(
		!!silas && silas.killed.total + silas.restored.total + silas.banished.total > 0
	);

	const columns = [
		{ label: m.campaign_dwl_sacrifices_ally() },
		{ label: m.campaign_dwl_sacrifices_survived(), align: 'right' as const },
		{ label: m.campaign_dwl_sacrifices_sacrificed(), align: 'right' as const }
	];
</script>

<ScenarioInfo {ctx} empty={hasAllies || hasSilas ? null : m.campaign_dwl_sacrifices_empty()}>
	{#snippet stats()}
		{#if hasAllies}
			<WidgetTable {columns} rows={allies} key={(r) => r.id}>
				{#snippet row(r)}
					<td class="{widgetTableCell} align-middle"><CardLine card={r.card} hideQuantity /></td>
					<td class="{widgetTableCell} text-right align-middle tabular-nums">
						<TimesCount
							tally={r.survived}
							class={COUNT_MUTED}
							label="{r.card.name} — {m.campaign_dwl_sacrifices_survived()}"
						/>
					</td>
					<td class="{widgetTableCell} text-right align-middle tabular-nums">
						<TimesCount
							tally={r.sacrificed}
							label="{r.card.name} — {m.campaign_dwl_sacrifices_sacrificed()}"
						/>
					</td>
				{/snippet}
			</WidgetTable>
		{/if}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_dwl_silas_heading(),
					stats: [
						{ tally: silas?.killed, label: m.campaign_dwl_silas_killed() },
						{ tally: silas?.restored, label: m.campaign_dwl_silas_restored() },
						{ tally: silas?.banished, label: m.campaign_dwl_silas_banished() }
					]
				}
			]}
		/>
	{/snippet}
</ScenarioInfo>
