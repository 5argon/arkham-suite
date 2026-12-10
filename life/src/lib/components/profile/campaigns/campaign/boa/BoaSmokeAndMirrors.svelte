<!-- @component Smoke and Mirrors: each suspect in a table (interrogated, the harbinger, unmasked in Queen of Ash), whether the cult was found, and the plays that interrogated the most suspects. -->
<script lang="ts">
	import { BOA_SUSPECTS, type CampaignBoa } from '$lib/campaign/campaigns/boa';
	import { cardByCode } from '$lib/card-data';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import { CardLine } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: boa, ctx }: CampaignWidgetProps<CampaignBoa> = $props();

	const sm = $derived(boa?.smokeAndMirrors);
	const columns = [
		{ label: m.campaign_boa_col_suspect() },
		{ label: m.campaign_boa_interrogated_heading(), align: 'right' as const },
		{ label: m.campaign_boa_harbinger_heading(), align: 'right' as const },
		{ label: m.campaign_boa_servant_unmasked(), align: 'right' as const }
	];
</script>

<ScenarioInfo {ctx} empty={sm?.played.total ? null : m.campaign_boa_smoke_empty()}>
	{#snippet stats()}
		<StatNumbers
			rows={[
				[
					{ tally: sm?.foundTheCult, label: m.campaign_boa_found_cult() },
					{ tally: sm?.searchFailed, label: m.campaign_boa_search_failed() }
				],
				{
					heading: m.campaign_boa_six_elites_heading(),
					stats: [
						{ tally: sm?.scouredArkham, label: m.campaign_boa_scoured_arkham() },
						{ tally: sm?.stirredUpTrouble, label: m.campaign_boa_stirred_up_trouble() }
					]
				}
			]}
		/>
		<WidgetTable {columns} rows={[...BOA_SUSPECTS]} key={(s) => s.id}>
			{#snippet row(s)}
				{@const card = cardByCode(s.code)}
				{@const name = card?.name ?? s.code}
				{@const t = boa?.suspects[s.id]}
				<td class="{widgetTableCell} align-middle">
					{#if card}<CardLine {card} hideQuantity />{:else}{name}{/if}
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount
						tally={t?.interrogated}
						label="{name} — {m.campaign_boa_interrogated_heading()}"
					/>
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount tally={t?.harbinger} label="{name} — {m.campaign_boa_harbinger_heading()}" />
				</td>
				<td class="{widgetTableCell} text-right align-middle tabular-nums">
					<TimesCount
						tally={t?.unmaskedInFinale}
						label="{name} — {m.campaign_boa_servant_unmasked()}"
					/>
				</td>
			{/snippet}
		</WidgetTable>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={sm?.mostInterrogated ?? []}
		heading={m.campaign_boa_most_interrogated_heading()}
		scoreLabel={m.campaign_boa_interrogated_heading()}
	/>
</ScenarioInfo>
