<!-- @component The average final list: its size, its split into assets, events and skills, and its resource curve. -->
<script lang="ts">
	import type { PlayerCardType } from '$lib/campaign/decks/card-identity';
	import { deckShape } from '$lib/campaign/decks/deck-views';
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

	const FILL: Record<PlayerCardType, string> = {
		asset: 'bg-secondary-500',
		event: 'bg-primary-500',
		skill: 'bg-primary-300 dark:bg-primary-600'
	};
	const shape = $derived(deckShape(totals));
</script>

{#if totals.lists}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ value: shape.size, label: m.decks_shape_cards() },
					{ value: shape.cost.toFixed(1), label: m.decks_shape_cost() },
					{ value: shape.levelled, label: m.decks_shape_levelled() }
				]
			]}
		/>
		<div>
			<SectionLabel variant="heading" align="center">{m.decks_shape_types()}</SectionLabel>
			<ShareBar
				segments={shape.types.map((t) => ({
					id: t.type,
					label: m.decks_type({ type: t.type }),
					value: t.copies,
					fill: FILL[t.type]
				}))}
			/>
		</div>
		<div>
			<SectionLabel variant="heading" align="center">{m.decks_shape_curve()}</SectionLabel>
			<ColumnChart
				columns={shape.curve.map((c) => ({
					id: String(c.cost),
					label: c.orMore ? m.decks_shape_cost_or_more({ cost: c.cost }) : String(c.cost),
					value: c.copies,
					detail: m.decks_shape_curve_detail({ count: c.copies })
				}))}
			/>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
