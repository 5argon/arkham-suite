<!-- @component The most-run assets of each slot, under the slot's icon and name. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import { ImageIconAssetSlots } from '@5argon/arkham-life-ui';
	import type { topBySlot } from '$lib/campaign/decks/card-views';
	import {
		CardDeckCount,
		DecksModal,
		DecksModalState,
		CardLineList,
		SectionLabel,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		slots,
		decksRunning
	}: {
		slots: ReturnType<typeof topBySlot>;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();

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
							<ImageIconAssetSlots slots={[col.slot]} />
							{m.cards_slot({ slot: col.slot })}
						</span>
					</SectionLabel>
					<CardLineList items={col.items} align="right" key={(item) => item.code} hideCardTypeIcon>
						{#snippet trailing(item)}<CardDeckCount
								code={item.code}
								text="×{item.decks}"
								{modal}
								{decksRunning}
							/>{/snippet}
					</CardLineList>
				</div>
			{/each}
		</div>
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_decks_no_lists()}</WidgetEmpty>
{/if}
