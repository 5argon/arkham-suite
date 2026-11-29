<!-- @component The story assets and story weaknesses the decks picked up during campaigns. -->
<script lang="ts">
	import { cardByCode } from '$lib/card-data';
	import { deckTiles } from '$lib/campaign/decks/card-views';
	import type { CardCount } from '$lib/profile/profile-types';
	import { LitTileGrid, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { cards }: { cards: CardCount[] } = $props();

	const isWeakness = (c: CardCount) => !!cardByCode(c.code)?.weakness;
	const assets = $derived(deckTiles(cards.filter((c) => !isWeakness(c))));
	const weaknesses = $derived(deckTiles(cards.filter(isWeakness)));
	const cols = 'grid-cols-4 @sm:grid-cols-5 @xl:grid-cols-7 @3xl:grid-cols-10';
</script>

{#if cards.length}
	<div class="space-y-5">
		{#if assets.length}
			<div>
				<SectionLabel variant="heading" align="center">{m.cards_campaign_assets()}</SectionLabel>
				<LitTileGrid tiles={assets} colsClass={cols} />
			</div>
		{/if}
		{#if weaknesses.length}
			<div>
				<SectionLabel variant="heading" align="center">{m.cards_campaign_weaknesses()}</SectionLabel
				>
				<LitTileGrid tiles={weaknesses} colsClass={cols} />
			</div>
		{/if}
	</div>
{:else}
	<WidgetEmpty>{m.cards_campaign_empty()}</WidgetEmpty>
{/if}
