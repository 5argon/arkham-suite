<!-- @component A two-sided spine per decision point: how many plays leaned each way or passed it neutral. -->
<script lang="ts">
	import { sourcePlays, type SourceTally } from '$lib/campaign/campaigns/two-sided';
	import {
		HoverTip,
		HoverTipState,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import ScenarioNameCell from './ScenarioNameCell.svelte';
	import type { TwoSidedSpec } from './two-sided';

	let { spec, sources }: { spec: TwoSidedSpec; sources: SourceTally[] } = $props();

	const rows = $derived(sources.filter((s) => sourcePlays(s)));
	const columns = $derived([
		{ label: spec.decisionColumn },
		...spec.sides.map((side) => ({ label: side.label, align: 'right' as const })),
		{ label: spec.neutralColumn, align: 'right' as const }
	]);

	const tip = new HoverTipState();
</script>

{#if rows.length}
	<WidgetTable {columns} {rows} key={(s) => s.scenario}>
		{#snippet row(s)}
			<ScenarioNameCell
				scenarioId={spec.iconScenario(s.scenario)}
				name={spec.sourceName(s.scenario)}
			/>
			{#each spec.sides as side (side.key)}
				<td class="{widgetTableCell} text-right tabular-nums">
					<TimesCount
						tally={s.sides[side.key]}
						class={side.tint}
						label="{spec.sourceName(s.scenario)} — {side.label}"
					/>
				</td>
			{/each}
			{#if s.neutral}
				<td class="{widgetTableCell} text-right tabular-nums">
					<TimesCount
						tally={s.neutral}
						class="text-primary-500"
						label="{spec.sourceName(s.scenario)} — {spec.neutralColumn}"
					/>
				</td>
			{:else}
				<td class="{widgetTableCell} text-primary-400 text-right">
					<span
						role="img"
						aria-label={spec.neutralNa}
						class="cursor-default"
						onmouseenter={(e) => tip.showText(spec.neutralNa, e)}
						onmouseleave={tip.hide}>—</span
					>
				</td>
			{/if}
		{/snippet}
	</WidgetTable>
	<HoverTip {tip} />
{/if}
