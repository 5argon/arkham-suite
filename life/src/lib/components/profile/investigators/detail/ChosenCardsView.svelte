<!-- @component The cards an investigator chooses among as scans, each with how many decks chose it, which opens the decks; with `split`, how many started with it and how many added it later. -->
<script lang="ts">
	import { BorderedContainer } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		CardDeckCount,
		CardScanWall,
		DecksModal,
		DecksModalState
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cards,
		split,
		decksRunning
	}: {
		/** Every card to choose, with the decks that chose it and those that added it later. */
		cards: { code: CardCode; decks: number; later: number }[];
		split: boolean;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
	const tiles = $derived(
		cards.flatMap((x) => {
			const card = cardByCode(x.code);
			return card ? [{ card, count: x.decks, later: x.later }] : [];
		})
	);
</script>

<BorderedContainer>
	<CardScanWall items={tiles} cols={tiles.length} dimUnused>
		{#snippet badge(t)}
			<span class="mt-1 flex flex-col items-center text-xs">
				{#if t.count}
					<CardDeckCount code={t.card.code} text="{t.count}×" {modal} {decksRunning} />
				{:else}
					<span class="text-primary-400 font-semibold tabular-nums">{t.count}×</span>
				{/if}
				{#if split && t.count > t.later}
					<span class="text-primary-500 whitespace-nowrap"
						>{m.investigators_chosen_started({ count: t.count - t.later })}</span
					>
				{/if}
				{#if split && t.later}
					<span class="text-primary-500 whitespace-nowrap"
						>{m.investigators_chosen_added({ count: t.later })}</span
					>
				{/if}
			</span>
		{/snippet}
	</CardScanWall>
</BorderedContainer>
<DecksModal {modal} />
