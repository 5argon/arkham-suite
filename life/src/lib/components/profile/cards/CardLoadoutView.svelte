<!-- @component The favourite asset of each slot, with the runners-up under it. -->
<script lang="ts">
	import { loadout, type CardRank } from '$lib/campaign/decks/card-views';
	import { cardClasses } from '$lib/campaign/decks/deck-career';
	import { CardThumb, WidgetEmpty, classTone } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { ranks }: { ranks: CardRank[] } = $props();

	const slots = $derived(loadout(ranks, 4));
	const label = (r: CardRank) => (r.card.xp ? `${r.card.name} (${r.card.xp})` : r.card.name);
	const tone = (r: CardRank) => classTone(cardClasses(r.card)[0]);
</script>

{#if slots.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
			{#each slots as s (s.slot)}
				{@const top = s.cards[0]}
				<div class="border-primary-200 dark:border-primary-700 min-w-0 rounded-lg border p-3">
					<div class="flex items-center gap-3">
						<CardThumb code={top.card.code} size="h-14 w-14" />
						<div class="min-w-0">
							<p class="text-primary-500 text-xs font-semibold tracking-wide uppercase">
								{m.cards_slot({ slot: s.slot })}
							</p>
							<p class="{tone(top).text} truncate leading-tight font-semibold">{label(top)}</p>
							<p class="text-primary-500 text-xs">{m.cards_decks({ count: top.stat.decks })}</p>
						</div>
					</div>
					{#if s.cards.length > 1}
						<ol
							class="border-primary-100 dark:border-primary-800/60 mt-2.5 space-y-1 border-t pt-2 text-sm"
						>
							{#each s.cards.slice(1) as r (r.card.code)}
								<li class="flex items-baseline justify-between gap-2">
									<span class="{tone(r).text} truncate">{label(r)}</span>
									<span class="text-primary-500 shrink-0 text-xs tabular-nums">×{r.stat.decks}</span
									>
								</li>
							{/each}
						</ol>
					{/if}
				</div>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.cards_none_run()}</WidgetEmpty>
{/if}
