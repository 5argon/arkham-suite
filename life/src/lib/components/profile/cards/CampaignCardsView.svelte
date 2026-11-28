<!-- @component The story assets and story weaknesses the decks picked up during campaigns. -->
<script lang="ts">
	import { cardByCode } from '$lib/card-data';
	import type { CardCount } from '$lib/profile/profile-types';
	import { LitTileGrid, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { cards }: { cards: CardCount[] } = $props();

	const tile = (c: CardCount) => ({
		id: c.code,
		code: c.code,
		count: c.decks,
		detail: m.cards_decks({ count: c.decks })
	});
	const isWeakness = (c: CardCount) => !!cardByCode(c.code)?.weakness;
	const assets = $derived(cards.filter((c) => !isWeakness(c)).map(tile));
	const weaknesses = $derived(cards.filter(isWeakness).map(tile));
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
