<!-- @component Cards by how many decks ran them, most first: the top five, and all of them in a modal. A count opens its decks. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		CappedList,
		CardDeckCount,
		CardLineList,
		DecksModal,
		DecksModalState,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import type { CardCount } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cards,
		title,
		decksRunning
	}: {
		/** Most first. */
		cards: CardCount[];
		/** Heads the modal. */
		title: string;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
</script>

{#if cards.length}
	<CappedList items={cards} limit={5} modalTitle={title}>
		{#snippet list(items)}
			<CardLineList {items} align="right" key={(item) => item.code}>
				{#snippet trailing(item)}<CardDeckCount
						code={item.code}
						text="×{item.decks}"
						{modal}
						{decksRunning}
					/>{/snippet}
			</CardLineList>
		{/snippet}
	</CappedList>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_top_empty()}</WidgetEmpty>
{/if}
