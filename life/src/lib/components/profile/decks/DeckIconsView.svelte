<!-- @component The commit icons an average final list carries, by skill. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import { deckShape } from '$lib/campaign/decks/deck-views';
	import type { DeckTotals } from '$lib/profile/profile-types';
	import { BarList, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { totals }: { totals: DeckTotals } = $props();

	const rows = $derived(
		deckShape(totals).icons.map(({ icon, count }) => ({
			id: icon,
			label: m.decks_icon({ icon }),
			value: count,
			text: count.toFixed(1)
		}))
	);
</script>

{#if totals.lists}
	<BarList {rows}>
		{#snippet icon(r)}
			<span class="text-primary-600 dark:text-primary-300">{@html safeMarkup(`[${r.id}]`)}</span>
		{/snippet}
	</BarList>
	<WidgetNote>{m.decks_icons_note({ count: totals.lists })}</WidgetNote>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
