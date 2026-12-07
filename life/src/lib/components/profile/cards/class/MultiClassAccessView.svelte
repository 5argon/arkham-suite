<!-- @component Every multi-class card with, per class of it, how many decks' investigators can include it by that class; each count opens its decks. -->
<script lang="ts">
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import { CardLine } from '@5argon/arkham-life-ui';
	import type { ArkhamInlineIcon, Card } from '@5argon/arkham-kohaku';
	import { cardLabel } from '$lib/campaign/decks/card-views';
	import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
	import { multiClassGroups } from '$lib/campaign/utils/card-filters';
	import {
		classTone,
		DecksButton,
		DecksModal,
		DecksModalState,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import type { MultiClassAccess } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cards,
		access,
		source
	}: {
		/** The multi-class cards there are to run. */
		cards: Card[];
		access: MultiClassAccess;
		source: CountSource;
	} = $props();

	const groups = $derived(multiClassGroups(cards));
	const modal = new DecksModalState();

	const content = (card: Card, cls: string, count: number) => ({
		title: `${cardLabel(card)} · ${m.shared_class({ class: cls })}`,
		summary: m.cards_usage_used_in({ count }),
		decks: countedDecks(source, count, (d) => !!d.access?.[card.code]?.includes(cls))
	});
</script>

{#snippet icon(cls: string)}
	<span class="flex text-base"><ArkhamIcon icon={`[${cls}]` as ArkhamInlineIcon} /></span>
{/snippet}

{#if groups.length}
	<div class="@container">
		<div class="gap-x-8 @2xl:columns-2">
			{#each groups as g (g.classes.join('/'))}
				<section class="mb-5 break-inside-avoid last:mb-0">
					<h3 class="mb-1 flex flex-wrap items-center gap-x-1.5 text-sm font-semibold">
						{#each g.classes as cls, i (cls)}
							{#if i}<span class="text-primary-400 font-normal">/</span>{/if}
							<span class="{classTone(cls).text} flex items-center gap-1">
								{@render icon(cls)}
								{m.shared_class({ class: cls })}
							</span>
						{:else}
							<span class="text-multiclass-700 dark:text-multiclass-300"
								>{m.cards_multi_class_access_three()}</span
							>
						{/each}
					</h3>
					<ul class="divide-primary-100 dark:divide-primary-800 divide-y text-sm">
						{#each g.cards as { card, classes } (card.code)}
							{@const counts = access[card.code] ?? {}}
							<li class="flex items-center justify-between gap-3 py-1">
								<div class="min-w-0 overflow-hidden">
									<CardLine
										{card}
										hideQuantity
										hideCardTypeIcon
										noReserveCardTypeIcon
										hideCardClassIcon
										hideIcons
										greyedOut={!Object.keys(counts).length}
									/>
								</div>
								<span class="flex shrink-0 items-center gap-3 tabular-nums">
									{#each classes as cls (cls)}
										{@const count = counts[cls] ?? 0}
										<span
											class="flex w-10 items-center justify-end gap-1 {classTone(cls).text} {count
												? ''
												: 'opacity-30'}"
										>
											{@render icon(cls)}
											{#if count}
												<DecksButton
													class="font-semibold"
													label="{cardLabel(card)} · {m.shared_class({ class: cls })}: ×{count}"
													{modal}
													content={() => content(card, cls, count)}>×{count}</DecksButton
												>
											{:else}
												<span>×0</span>
											{/if}
										</span>
									{/each}
								</span>
							</li>
						{/each}
					</ul>
				</section>
			{/each}
		</div>
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
