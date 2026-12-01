<!-- @component The favourite asset of each slot, under the slot's icon, with the runners-up under it. -->
<script lang="ts">
	import { SlotIcon } from '@5argon/arkham-icon';
	import { cardClasses } from '$lib/campaign/decks/card-identity';
	import { cardLabel, type CardRank, type topBySlot } from '$lib/campaign/decks/card-views';
	import {
		CardThumb,
		COUNT_MUTED,
		PANEL,
		SectionLabel,
		TimesCount,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { slots }: { slots: ReturnType<typeof topBySlot> } = $props();

	const tone = (r: CardRank) => classTone(cardClasses(r.card)[0]);
</script>

{#if slots.length}
	<div class="@container">
		<div class="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
			{#each slots as s (s.slot)}
				{@const top = s.cards[0]}
				<div class="{PANEL} min-w-0 p-3">
					<div class="flex items-center gap-3">
						<CardThumb code={top.card.code} size="h-14 w-14" />
						<div class="min-w-0">
							<SectionLabel>
								<span class="inline-flex items-center gap-1">
									<span class="flex text-sm"><SlotIcon slot={s.slot} /></span>
									{m.cards_slot({ slot: s.slot })}
								</span>
							</SectionLabel>
							<p class="{tone(top).text} truncate leading-tight font-semibold">
								{cardLabel(top.card)}
							</p>
							<p class="text-primary-500 text-xs">{m.cards_decks({ count: top.stat.decks })}</p>
						</div>
					</div>
					{#if s.cards.length > 1}
						<ol
							class="border-primary-100 dark:border-primary-800/60 mt-2.5 space-y-1 border-t pt-2 text-sm"
						>
							{#each s.cards.slice(1) as r (r.card.code)}
								<li class="flex items-baseline justify-between gap-2">
									<span class="{tone(r).text} truncate">{cardLabel(r.card)}</span>
									<span class="shrink-0 text-xs tabular-nums"
										><TimesCount value={r.stat.decks} class={COUNT_MUTED} /></span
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
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
