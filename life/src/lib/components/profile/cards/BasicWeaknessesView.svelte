<!-- @component Every basic weakness there is to draw, lit by the decks that drew it. -->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import { LitTileGrid } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		pool,
		draws
	}: {
		pool: Card[];
		draws: ProfilePayload['weaknessDraws'];
	} = $props();

	const drawn = $derived(new Map(draws.map((d) => [d.code, d])));
	const tiles = $derived(
		pool
			.map((card) => {
				const d = drawn.get(card.code);
				const names = (d?.investigators ?? []).map((c) => cardByCode(c)?.name ?? c).join(', ');
				return {
					id: card.code,
					code: card.code,
					count: d?.decks ?? 0,
					detail: d
						? m.cards_weakness_drawn({ count: d.decks, names })
						: m.cards_weakness_never()
				};
			})
			.sort((a, b) => b.count - a.count)
	);
</script>

<LitTileGrid
	{tiles}
	colsClass="grid-cols-4 @sm:grid-cols-5 @xl:grid-cols-7 @3xl:grid-cols-10"
/>
