<!-- @component The Search for Kadath: the Dreamlands regions each play reached, in a table, and what happened in Ulthar. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdea, ctx }: CampaignWidgetProps<CampaignTdea> = $props();

	const s = $derived(tdea?.searchForKadath);
	const REGIONS: { id: string; label: () => string }[] = [
		{ id: 'oriab', label: m.campaign_tdea_search_oriab },
		{ id: 'minar', label: m.campaign_tdea_search_minar },
		{ id: 'forbidden_lands', label: m.campaign_tdea_search_forbidden },
		{ id: 'timeless_realm', label: m.campaign_tdea_search_timeless }
	];
	const rows = $derived(REGIONS.map((r) => ({ ...r, plays: s?.route[r.id] })));
	const columns = [
		{ label: m.campaign_tdea_search_col_region() },
		{ label: m.campaign_tdea_search_col_reached(), align: 'right' as const }
	];
	const searched = $derived(rows.some((r) => r.plays?.total));
	const ulthar = $derived([
		{ tally: s?.forcedIntoTemple, label: m.campaign_tdea_search_forced() },
		{ tally: s?.brokeLawOfUlthar, label: m.campaign_tdea_search_ulthar() }
	]);
	const inUlthar = $derived(ulthar.some((st) => st.tally?.total));
</script>

<ScenarioInfo {ctx} empty={searched || inUlthar ? null : m.campaign_tdea_search_empty()}>
	{#snippet stats()}
		{#if searched}
			<WidgetTable {columns} {rows} key={(r) => r.id}>
				{#snippet row(r)}
					<td
						class="{widgetTableCell} {r.plays?.total
							? 'text-black dark:text-white'
							: 'text-primary-400'}">{r.label()}</td
					>
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={r.plays} label={r.label()} />
					</td>
				{/snippet}
			</WidgetTable>
		{/if}
		<StatNumbers rows={[ulthar]} />
	{/snippet}
</ScenarioInfo>
