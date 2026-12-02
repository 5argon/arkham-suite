<!-- @component Core set cards by class, each as a card square with the decks that ran any printing it merges. A card shows when one of its printings is owned, or a deck ran it. -->
<script lang="ts">
	import type { CardCode, Product } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import { canonCardCode, cardClasses, PLAYER_CLASSES } from '$lib/campaign/decks/card-identity';
	import { spotlightTiles, type SpotlightCard } from '$lib/campaign/utils/card-filters';
	import { isCardOwned } from '$lib/campaign/utils/ownership';
	import {
		CardSquares,
		SectionLabel,
		WidgetEmpty,
		type CardSquareItem
	} from '$lib/components/profile/_primitives';
	import type { CardStat } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		spotlights,
		cardStats,
		ownedProducts,
		decksRunning
	}: {
		spotlights: SpotlightCard[];
		cardStats: Record<CardCode, CardStat>;
		ownedProducts: Product[] | null;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const shown = $derived(
		spotlights.filter(
			(s) =>
				s.codes.some((code) => isCardOwned(cardByCode(code)?.product, ownedProducts)) ||
				(cardStats[canonCardCode(s.displayCode)]?.decks ?? 0) > 0
		)
	);
	const classOf = (s: SpotlightCard): string | undefined => {
		const card = cardByCode(s.displayCode);
		return card ? cardClasses(card)[0] : undefined;
	};
	const groups = $derived(
		PLAYER_CLASSES.flatMap((cls) => {
			const own = shown.filter((s) => classOf(s) === cls);
			const items: CardSquareItem[] = spotlightTiles(own, cardStats).map((t) => ({
				code: t.card.code,
				count: t.count,
				detail: t.count ? m.cards_usage_used_in({ count: t.count }) : m.cards_usage_unplayed()
			}));
			return items.length ? [{ cls, items }] : [];
		})
	);
</script>

{#if groups.length}
	<div class="flex flex-wrap gap-x-8 gap-y-3">
		{#each groups as g (g.cls)}
			<div>
				<SectionLabel>{m.shared_class({ class: g.cls })}</SectionLabel>
				<CardSquares items={g.items} {decksRunning} />
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
