<!-- @component The commit icons an average final list carries, by skill. -->
<script lang="ts">
	import { safeMarkup } from '$lib/profile/markup';
	import { commitIcons } from '$lib/campaign/decks/deck-views';
	import type { DeckTotals } from '$lib/profile/profile-types';
	import { BarList, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { totals }: { totals: DeckTotals } = $props();

	const rows = $derived(
		commitIcons(totals).map(({ icon, count }) => ({
			id: icon,
			label: m.cards_decks_icon({ icon }),
			value: count,
			text: count.toFixed(1)
		}))
	);
</script>

{#if totals.withList}
	<BarList {rows}>
		{#snippet icon(r)}
			<span class="text-primary-600 dark:text-primary-300">{@html safeMarkup(`[${r.id}]`)}</span>
		{/snippet}
	</BarList>
	<WidgetNote>{m.cards_decks_icons_note({ count: totals.withList })}</WidgetNote>
{:else}
	<WidgetEmpty>{m.cards_decks_no_lists()}</WidgetEmpty>
{/if}
