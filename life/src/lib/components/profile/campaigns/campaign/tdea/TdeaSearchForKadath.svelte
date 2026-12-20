<!-- @component The Search for Kadath: each route of Dreamlands regions sailed, in order, with its plays, and what happened in Ulthar. -->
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
	const REGION: Record<string, () => string> = {
		oriab: m.campaign_tdea_search_oriab,
		minar: m.campaign_tdea_search_minar,
		forbidden_lands: m.campaign_tdea_search_forbidden,
		timeless_realm: m.campaign_tdea_search_timeless
	};
	const routes = $derived(
		((ctx.logOnly ? s?.logRoutes : s?.routes) ?? []).map((r) => ({
			key: r.regions.join('>'),
			regions: r.regions.map((id) => REGION[id]?.() ?? id),
			plays: r.plays
		}))
	);
	const columns = [
		{ label: m.campaign_tdea_search_col_route() },
		{ label: m.campaign_tdea_search_col_plays(), align: 'right' as const }
	];
	const ulthar = $derived([
		{ tally: s?.forcedIntoTemple, label: m.campaign_tdea_search_forced() },
		{ tally: s?.brokeLawOfUlthar, label: m.campaign_tdea_search_ulthar() }
	]);
	const inUlthar = $derived(ulthar.some((st) => st.tally?.total));
</script>

<ScenarioInfo {ctx} empty={routes.length || inUlthar ? null : m.campaign_tdea_search_empty()}>
	{#snippet stats()}
		{#if routes.length}
			<WidgetTable {columns} rows={routes} key={(r) => r.key}>
				{#snippet row(r)}
					<td class="{widgetTableCell} text-black dark:text-white">
						{#each r.regions as region, i (i)}{#if i}<span class="text-primary-400 mx-1.5">→</span
								>{/if}{region}{/each}
					</td>
					<td class="{widgetTableCell} text-right tabular-nums">
						<TimesCount tally={r.plays} label={r.regions.join(' → ')} />
					</td>
				{/snippet}
			</WidgetTable>
		{/if}
		<StatNumbers rows={[ulthar]} />
	{/snippet}
</ScenarioInfo>
