<!-- @component A set of cards as a lit icon grid, with the share ever used: every owned card matching a filter, or one core set. -->
<script lang="ts">
	import { FlexibleCardDisplay, type CardItem } from '@5argon/arkham-life-ui';
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		items,
		played,
		coreName = null
	}: {
		items: CardItem[];
		/** How many of them a deck ever ran. */
		played: number;
		/** The core set the cards are; its name leads the summary and its cards group by class. */
		coreName?: string | null;
	} = $props();

	const share = $derived({
		played,
		total: items.length,
		percent: sharePercent({ played, total: items.length })
	});
</script>

{#if items.length}
	<p class="text-primary-600 dark:text-primary-400 mb-3 text-sm">
		{coreName
			? m.cards_core_utilization({ name: coreName, ...share })
			: m.cards_utilization_used(share)}
	</p>
	<FlexibleCardDisplay
		cards={items}
		defaultSettings={coreName
			? { grouping: ['class'], sortingOrder: ['level'] }
			: { grouping: [], sortingOrder: ['class', 'level'] }}
		defaultViewMode="icons"
		hideChecklistMode
		hideViewMode
		hideGroupingSorting
		showIconCount
	/>
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
