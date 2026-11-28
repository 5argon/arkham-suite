<!-- @component The commit icons an average final list carries, by skill. -->
<script lang="ts">
	import { parseArkhamMarkup } from '@5argon/arkham-life-ui';
	import { perList } from '$lib/campaign/decks/deck-views';
	import type { DeckTotals } from '$lib/profile/profile-types';
	import { BarList, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { totals }: { totals: DeckTotals } = $props();

	const ICONS = ['willpower', 'intellect', 'combat', 'agility', 'wild'];
	const rows = $derived(
		ICONS.map((id, i) => {
			const average = perList(totals.icons[i], totals) ?? 0;
			return {
				id,
				label: m.decks_icon({ icon: id }),
				value: average,
				text: average.toFixed(1)
			};
		})
	);
</script>

{#if totals.lists}
	<BarList {rows}>
		{#snippet icon(r)}
			<span class="text-primary-600 dark:text-primary-300"
				>{@html parseArkhamMarkup(`[${r.id}]`)}</span
			>
		{/snippet}
	</BarList>
	<WidgetNote>{m.decks_icons_note({ count: totals.lists })}</WidgetNote>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
