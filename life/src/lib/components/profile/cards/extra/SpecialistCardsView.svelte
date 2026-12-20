<!-- @component Specialist cards fielded: the investigators who ran any, each hovering to the ones they can include with how many of their decks ran them; then per allowed trait the cards with how many decks of investigators of that trait ran them. Clicking a lit card opens those decks. -->
<script lang="ts">
	import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
	import { CardLine, CardSquare, CardSquareCount, HoverTooltip } from '@5argon/arkham-life-ui';
	import { canonCardCode } from '$lib/campaign/decks/card-identity';
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
	import {
		investigatorHasTrait,
		specialistMatrix,
		specialistsFor
	} from '$lib/campaign/utils/card-filters';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import {
		cardDecksContent,
		COUNT_ACCENT,
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		TipCardSquare,
		UsedShare,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		specialistUsage,
		roster,
		trackedProducts,
		source
	}: {
		specialistUsage: ProfilePayload['specialistUsage'];
		/** Every investigator there is to play. */
		roster: Card[];
		trackedProducts: Product[] | null;
		source: CountSource;
	} = $props();

	const matrix = $derived(specialistMatrix(specialistUsage, roster, trackedProducts));
	const titleCase = (t: string): string => t.replace(/(^|\s)\S/g, (s) => s.toUpperCase());

	const tip = new HoverTipState();
	const modal = new DecksModalState();

	/** The investigator under the pointer. */
	let hovered = $state.raw<{ card: Card; el: HTMLElement } | null>(null);
	const hoveredCards = $derived(
		hovered ? specialistsFor(hovered.card, specialistUsage, trackedProducts) : []
	);

	function openDecks(code: CardCode, trait: string, decks: number) {
		const canon = canonCardCode(code);
		tip.hide();
		modal.open(
			cardDecksContent(
				code,
				countedDecks(
					source,
					decks,
					(d) => d.cards.includes(canon) && investigatorHasTrait(d.investigator, trait)
				)
			)
		);
	}
</script>

{#if matrix.traits.length}
	<div class="@container flex flex-col gap-4">
		<div>
			<p class="mb-2">
				<UsedShare
					{...matrix.investigators}
					label={m.cards_extra_specialist_investigators()}
					text={m.cards_extra_specialist_investigators_share({
						...matrix.investigators,
						percent: sharePercent(matrix.investigators)
					})}
				/>
			</p>
			<div class="flex flex-wrap gap-1.5">
				{#each matrix.roster as inv (inv.card.code)}
					<span
						role="img"
						aria-label={inv.card.name}
						class="shrink-0 {inv.lit ? '' : 'grayscale'}"
						onmouseenter={(e) => (hovered = { card: inv.card, el: e.currentTarget })}
						onmouseleave={() => (hovered = null)}
					>
						<CardSquare card={inv.card} greyedOut={!inv.lit} />
					</span>
				{/each}
			</div>
		</div>

		<div>
			<p class="mb-2">
				<UsedShare {...matrix.cards} label={m.cards_extra_specialist_cards()} />
			</p>
			<div class="grid grid-cols-1 gap-x-4 @2xl:grid-cols-2 @4xl:grid-cols-3">
				{#each matrix.traits as r (r.trait)}
					<div
						class="border-primary-100 dark:border-primary-800/60 flex items-start gap-2 border-b pt-2"
					>
						<div class="text-primary-700 dark:text-primary-200 w-26 shrink-0 text-sm font-semibold">
							{titleCase(r.trait)}
						</div>
						<div class="flex flex-wrap gap-x-2">
							{#each r.cards as { card, decks } (card.code)}
								<div class="flex flex-col items-center">
									<TipCardSquare
										{card}
										{tip}
										greyedOut={!decks}
										onclick={decks && modal.available
											? () => openDecks(card.code, r.trait, decks)
											: undefined}
									/>
									<CardSquareCount count={decks} />
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>
	<HoverTip {tip} />
	<DecksModal {modal} />
	<HoverTooltip visible={!!hovered} referenceElement={hovered?.el}>
		{#if hovered}
			<div class="max-w-[calc(100vw-2.5rem)] py-1 text-xs text-neutral-900 dark:text-neutral-100">
				<CardLine card={hovered.card} hideQuantity hideStrip noReserveCardTypeIcon />
				{#if hoveredCards.length}
					<ul class="mt-1.5 flex flex-col gap-0.5">
						{#each hoveredCards as { card, decks } (card.code)}
							<li class="flex items-center justify-between gap-4">
								<div class="min-w-0 overflow-hidden">
									<CardLine
										{card}
										hideQuantity
										hideCardTypeIcon
										noReserveCardTypeIcon
										hideIcons
										greyedOut={!decks}
									/>
								</div>
								<span
									class="shrink-0 tabular-nums {decks
										? `${COUNT_ACCENT} font-semibold`
										: 'opacity-30'}">×{decks}</span
								>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="mt-1 text-neutral-600 dark:text-neutral-300">
						{m.cards_extra_specialist_none()}
					</p>
				{/if}
			</div>
		{/if}
	</HoverTooltip>
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
