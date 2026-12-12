<!-- @component Union and Disillusion: the side taken, the ritual's aftermath, who of the missing persons came back alive or dead (each count opening its campaigns), the Act 3 version played, and the achievements for the Lodge or the coven winning the campaign here. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';

	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { CardLine } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import {
		COUNT_MUTED,
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';
	import { ALLEGIANCE_TINT } from './tcu-spine';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	const u = $derived(tcu?.union);
	const COSMOS: Record<string, () => string> = {
		I: m.campaign_tcu_cosmos_v1,
		II: m.campaign_tcu_cosmos_v2,
		III: m.campaign_tcu_cosmos_v3,
		IV: m.campaign_tcu_cosmos_v4
	};
	const groups = $derived([
		{
			heading: m.campaign_tcu_union_pnr_heading(),
			stats: [
				{ tally: u?.sidedLodge, label: m.campaign_tcu_union_sided_lodge() },
				{ tally: u?.sidedCoven, label: m.campaign_tcu_union_sided_coven() }
			]
		},
		{
			heading: m.campaign_tcu_union_aftermath_heading(),
			stats: [
				{ tally: u?.lodgeTrueWork, label: m.campaign_tcu_union_true_work() },
				{ tally: u?.sanfordPossesses, label: m.campaign_tcu_union_sanford() },
				{ tally: u?.anettePossessed, label: m.campaign_tcu_union_anette() }
			]
		}
	]);
	const persons = $derived(
		(tcu?.missingPersons ?? []).filter((p) => p.union.alive.total || p.union.dead.total)
	);
	const personColumns = [
		{ label: m.campaign_tcu_persons_col_person() },
		{ label: m.campaign_tcu_union_alive(), align: 'right' as const },
		{ label: m.campaign_tcu_union_dead(), align: 'right' as const }
	];
	const cosmos = $derived(hasVersionTable(ctx));
	const hasData = $derived(
		groups.some((g) => g.stats.some((s) => s.tally?.total)) || persons.length > 0 || cosmos
	);
</script>

<!-- The endings here where the Lodge or the coven wins the campaign earn these two. -->
<ScenarioInfo
	{ctx}
	empty={hasData ? null : m.campaign_tcu_union_empty()}
	achievements={['new_world_order', 'immortality_sounds_nice']}
>
	{#snippet stats()}
		<StatNumbers rows={groups} />
		{#if persons.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_tcu_union_survivors_heading()}</SectionLabel
				>
				<WidgetTable columns={personColumns} rows={persons} key={(p) => p.code}>
					{#snippet row(p)}
						{@const card = cardByCode(p.code)}
						{@const name = card?.name ?? p.code}
						<td class="{widgetTableCell} align-middle">
							{#if card}<CardLine {card} hideQuantity />{:else}{name}{/if}
						</td>
						<td class="{widgetTableCell} text-right align-middle tabular-nums">
							<TimesCount tally={p.union.alive} label="{name} — {m.campaign_tcu_union_alive()}" />
						</td>
						<td class="{widgetTableCell} text-right align-middle tabular-nums">
							<TimesCount
								tally={p.union.dead}
								class={COUNT_MUTED}
								label="{name} — {m.campaign_tcu_union_dead()}"
							/>
						</td>
					{/snippet}
				</WidgetTable>
			</div>
		{/if}
		{#if cosmos}
			<ScenarioVersionTable
				{ctx}
				title={m.campaign_tcu_cosmos_heading()}
				label={(v) => COSMOS[v]?.() ?? v}
				accent={(v) => ALLEGIANCE_TINT[v === 'I' ? 'lodge' : 'coven']}
				showSucceedFailed
			/>
		{/if}
	{/snippet}
</ScenarioInfo>
