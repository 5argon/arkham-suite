<!-- @component The Vanishing of Elina Harper: the mission's result, and in tables how often each suspect and hideout was accused and each suspect was left out for blood. -->
<script lang="ts">
	import { TIC_HIDEOUTS, TIC_SUSPECTS, type CampaignTic } from '$lib/campaign/campaigns/tic';
	import { cardByCode } from '$lib/card-data';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import { CardLine } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const HARPER = '07083';
	const h = $derived(tic?.harper);
	const suspects = $derived(
		TIC_SUSPECTS.map((s) => ({
			...s,
			name: logText('tic', `possible_suspects.${s.id}`),
			accused: h?.suspect[s.id],
			outForBlood: h?.outForBlood[s.id]
		}))
	);
	const hideouts = $derived(
		TIC_HIDEOUTS.map((x) => ({
			...x,
			name: logText('tic', `possible_hideouts.${x.id}`),
			accused: h?.hideout[x.id]
		}))
	);
	const accused = $derived(
		[...suspects, ...hideouts].some((r) => r.accused?.total) ||
			suspects.some((s) => s.outForBlood?.total)
	);
	const suspectColumns = [
		{ label: m.campaign_tic_harper_col_suspect() },
		{ label: m.campaign_tic_harper_col_accused(), align: 'right' as const },
		{ label: m.campaign_tic_harper_col_out_for_blood(), align: 'right' as const }
	];
	const hideoutColumns = [
		{ label: m.campaign_tic_harper_col_hideout() },
		{ label: m.campaign_tic_harper_col_accused(), align: 'right' as const }
	];
</script>

{#snippet nameCell(code: string, name: string)}
	{@const card = cardByCode(code)}
	<td class="{widgetTableCell} align-middle">
		{#if card}<CardLine {card} hideQuantity />{:else}{name}{/if}
	</td>
{/snippet}

<ScenarioInfo {ctx} headerCards={[{ code: HARPER, objectTop: true }]}>
	{#snippet stats()}
		<StatNumbers
			empty={accused ? undefined : m.campaign_tic_harper_empty()}
			rows={[
				[
					{ tally: h?.missionSucceeded, label: m.campaign_tic_harper_succeeded() },
					{ tally: h?.missionFailed, label: m.campaign_tic_harper_failed() }
				]
			]}
		/>
	{/snippet}

	{#if accused}
		<WidgetTable columns={suspectColumns} rows={suspects} key={(s) => s.id}>
			{#snippet row(s)}
				{@render nameCell(s.code, s.name)}
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={s.accused} label="{s.name} — {m.campaign_tic_harper_col_accused()}" />
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount
						tally={s.outForBlood}
						label="{s.name} — {m.campaign_tic_harper_col_out_for_blood()}"
					/>
				</td>
			{/snippet}
		</WidgetTable>
		<WidgetTable columns={hideoutColumns} rows={hideouts} key={(x) => x.id}>
			{#snippet row(x)}
				{@render nameCell(x.code, x.name)}
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={x.accused} label="{x.name} — {m.campaign_tic_harper_col_accused()}" />
				</td>
			{/snippet}
		</WidgetTable>
	{/if}
</ScenarioInfo>
