<!-- @component The average final list: its size, its split into assets, events and skills, and its resource curve. -->
<script lang="ts">
	import { perList } from '$lib/campaign/decks/deck-views';
	import type { DeckTotals } from '$lib/profile/profile-types';
	import {
		ColumnChart,
		SectionLabel,
		ShareBar,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { totals }: { totals: DeckTotals } = $props();

	const TYPES = [
		{ id: 'asset', fill: 'bg-secondary-500' },
		{ id: 'event', fill: 'bg-primary-500' },
		{ id: 'skill', fill: 'bg-primary-300 dark:bg-primary-600' }
	];
	const average = (n: number) => perList(n, totals) ?? 0;
	const costed = $derived(totals.costs.reduce((n, c) => n + c, 0));
	const averageCost = $derived(
		costed ? totals.costs.reduce((n, c, cost) => n + c * cost, 0) / costed : 0
	);
	const levelled = $derived(totals.levels.slice(1).reduce((n, c) => n + c, 0));
</script>

{#if totals.lists}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ value: average(totals.size), label: m.decks_shape_cards() },
					{ value: averageCost.toFixed(1), label: m.decks_shape_cost() },
					{ value: average(levelled), label: m.decks_shape_levelled() }
				]
			]}
		/>
		<div>
			<SectionLabel variant="heading" align="center">{m.decks_shape_types()}</SectionLabel>
			<ShareBar
				segments={TYPES.map((t, i) => ({
					id: t.id,
					label: m.decks_type({ type: t.id }),
					value: average(totals.types[i]),
					fill: t.fill
				}))}
			/>
		</div>
		<div>
			<SectionLabel variant="heading" align="center">{m.decks_shape_curve()}</SectionLabel>
			<ColumnChart
				columns={totals.costs.map((copies, cost) => ({
					id: String(cost),
					label: cost === totals.costs.length - 1 ? `${cost}+` : String(cost),
					value: average(copies),
					detail: m.decks_shape_curve_detail({ count: average(copies) })
				}))}
			/>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
