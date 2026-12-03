<!-- @component A set of cards lit by use: as card scans with a count under each when there are few, else as a `CardUtilizationView` icon grid. A count opens its decks. -->
<script lang="ts">
	import { BorderedContainer, type CardItem } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { cardClasses, PLAYER_CLASSES } from '$lib/campaign/decks/card-identity';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		CardDeckCount,
		CardScanWall,
		DecksModal,
		DecksModalState,
		UsedShare
	} from '$lib/components/profile/_primitives';
	import CardUtilizationView from './CardUtilizationView.svelte';

	let {
		items,
		played,
		decksRunning
	}: {
		items: CardItem[];
		/** How many of them a deck ever ran. */
		played: number;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	/** Two rows of scans. */
	const FEW = 12;

	const modal = new DecksModalState();
	const classRank = ({ card }: CardItem) => PLAYER_CLASSES.indexOf(cardClasses(card)[0]);
	const tiles = $derived(
		[...items]
			.sort((a, b) => classRank(a) - classRank(b) || a.card.code.localeCompare(b.card.code))
			.map((i) => ({ card: i.card, count: i.iconCount ?? 0 }))
	);
</script>

{#if items.length && items.length <= FEW}
	<div class="mb-3 flex justify-end">
		<UsedShare {played} total={items.length} />
	</div>
	<BorderedContainer>
		<CardScanWall items={tiles} dimUnused>
			{#snippet badge(t)}
				<span class="mt-1 text-xs">
					{#if t.count}
						<CardDeckCount code={t.card.code} text="{t.count}×" {modal} {decksRunning} />
					{:else}
						<span class="text-primary-400 font-semibold tabular-nums">{t.count}×</span>
					{/if}
				</span>
			{/snippet}
		</CardScanWall>
	</BorderedContainer>
	<DecksModal {modal} />
{:else}
	<CardUtilizationView {items} {played} {decksRunning} />
{/if}
