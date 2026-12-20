<!-- @component A few spotlight cards as scans lit by lifetime use, each with its deck count, which opens the decks, and any insight rows over the decks. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BorderedContainer } from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import {
		spotlightTiles,
		type InsightRow,
		type SpotlightCard
	} from '$lib/campaign/utils/card-filters';
	import type { CardStat } from '$lib/profile/profile-types';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		CardDeckCount,
		CardScanWall,
		DecksModal,
		DecksModalState,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import InsightTable from './InsightTable.svelte';

	let {
		spotlights,
		cardStats,
		rows,
		decksRunning,
		cols,
		children
	}: {
		spotlights: SpotlightCard[];
		cardStats: Record<CardCode, CardStat>;
		rows?: InsightRow[];
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
		cols?: number;
		children?: Snippet;
	} = $props();

	const modal = new DecksModalState();

	const tiles = $derived(spotlightTiles(spotlights, cardStats));
</script>

{#if tiles.length}
	<div class="flex flex-col gap-4">
		<BorderedContainer>
			<CardScanWall items={tiles} {cols} dimUnused>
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
		{#if rows}<InsightTable {rows} />{/if}
		{@render children?.()}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
