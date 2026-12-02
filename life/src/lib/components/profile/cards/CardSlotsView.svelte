<!-- @component The most-run assets of each slot, under the slot's icon and name. -->
<script lang="ts">
	import { SlotIcon } from '@5argon/arkham-icon';
	import type { topBySlot } from '$lib/campaign/decks/card-views';
	import {
		CardLineList,
		COUNT_MUTED,
		SectionLabel,
		TimesCount,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { slots }: { slots: ReturnType<typeof topBySlot> } = $props();

	const columns = $derived(
		slots.map((s) => ({
			slot: s.slot,
			items: s.cards.map((r) => ({ code: r.card.code, decks: r.stat.decks }))
		}))
	);
</script>

{#if columns.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-4 @2xl:grid-cols-3">
			{#each columns as col (col.slot)}
				<div class="min-w-0">
					<SectionLabel variant="heading">
						<span class="inline-flex items-center gap-1.5">
							<span class="flex"><SlotIcon slot={col.slot} /></span>
							{m.cards_slot({ slot: col.slot })}
						</span>
					</SectionLabel>
					<CardLineList items={col.items} align="right" key={(item) => item.code}>
						{#snippet trailing(item)}<TimesCount value={item.decks} class={COUNT_MUTED} />{/snippet}
					</CardLineList>
				</div>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
