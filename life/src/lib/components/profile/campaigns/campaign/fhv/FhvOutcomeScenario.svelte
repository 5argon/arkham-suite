<!-- @component A scenario passport counting its logged outcomes under short labels, picturing the villagers it centres on; a Day scenario also lists each Day and Night it was played on, with the villagers there by Day lit by how often each was met. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		FHV_PASSPORTS,
		FHV_VILLAGERS,
		fhvVillagerName,
		type CampaignFhv
	} from '$lib/campaign/campaigns/fhv';
	import { logText, portraitUrl } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		FULL_ROW,
		LitTileGrid,
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { fhvSlotName } from './fhv-labels';
	import { fhvVillagerTiles } from './fhv-tiles';
	import { FHV_SCENARIO_VIEWS } from './fhv-views';

	let {
		blob: fhv,
		ctx,
		hasMore = false,
		children
	}: CampaignWidgetProps<CampaignFhv> & {
		/** `children` has something to show, so the empty note is left out. */
		hasMore?: boolean;
		children?: Snippet;
	} = $props();

	const scenario = $derived(ctx.scenario ?? '');
	const passport = $derived(FHV_PASSPORTS[scenario] ?? { villagers: [], keys: [] });
	const counts = $derived(fhv?.scenarios[scenario] ?? {});
	const rows = $derived(
		(FHV_SCENARIO_VIEWS[scenario] ?? []).map((g) => ({
			heading: g.heading?.(),
			stats: g.stats.map((st) => ({
				tally: counts[st.key],
				label: st.label?.() ?? logText('fhv', st.key).replace(/\.$/, '')
			}))
		}))
	);
	const hit = $derived(rows.some((g) => g.stats.some((st) => st.tally?.total)));

	const slots = $derived(
		(ctx.logOnly ? [] : (fhv?.residentsBySlot[scenario] ?? [])).map((s) => ({
			...s,
			name: fhvSlotName(s.slot),
			// The villagers there then, in campaign-log order.
			tiles: fhvVillagerTiles(
				FHV_VILLAGERS.map((v) => v.id).filter((v) => s.met[v]),
				(v) => s.met[v],
				(name, times) => m.campaign_fhv_met_tile({ name, times }),
				(name) => m.campaign_fhv_met_tile_none({ name }),
				true
			)
		}))
	);
	const slotColumns = [
		{ label: m.campaign_fhv_days_col_day() },
		{ label: m.campaign_fhv_met_col_played(), align: 'right' as const },
		{ label: m.campaign_fhv_met_col_residents() }
	];
	const headerCards = $derived(
		passport.villagers.map((v) => ({
			src: portraitUrl('fhv', v),
			label: fhvVillagerName(v),
			objectTop: true
		}))
	);
</script>

<ScenarioInfo
	{ctx}
	showPlays
	{headerCards}
	empty={hit || hasMore || slots.some((s) => s.plays.total)
		? null
		: m.campaign_fhv_scenario_empty()}
>
	{#snippet stats()}
		{#if hit}
			<StatNumbers {rows} />
		{/if}
		{@render children?.()}
		{#if slots.length}
			<div>
				<SectionLabel variant="heading" align="center">{m.campaign_fhv_days_heading()}</SectionLabel
				>
				<WidgetTable columns={slotColumns} rows={slots} key={(s) => s.slot}>
					{#snippet row(s)}
						<td class="{widgetTableCell} whitespace-nowrap text-black dark:text-white">{s.name}</td>
						<td class="{widgetTableCell} text-right tabular-nums">
							<TimesCount tally={s.plays} label={s.name} />
						</td>
						<td class="{widgetTableCell} {FULL_ROW}">
							{#if s.tiles.length}
								<LitTileGrid
									tiles={s.tiles}
									layout="flex"
									start
									tileClass="w-9"
									showLabel={false}
									countPosition="below"
								/>
							{/if}
						</td>
					{/snippet}
				</WidgetTable>
			</div>
		{/if}
	{/snippet}
</ScenarioInfo>
