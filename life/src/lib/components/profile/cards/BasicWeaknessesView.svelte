<!-- @component Every basic weakness there is to draw as a card square, lit with the times it was drawn: by chapter, then by product. Each square hovers to its card line and who drew it, and clicking a lit one opens the decks. -->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { CardCode, Product } from '@5argon/arkham-kohaku';
	import type { weaknessChapters } from '$lib/campaign/decks/card-views';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		chapterLabel,
		isSingleProduct,
		productGroupLabel
	} from '$lib/campaign/decks/product-groups';
	import {
		CardSquares,
		DecksModal,
		DecksModalState,
		PANEL,
		SectionLabel,
		WidgetEmpty,
		cardDecksContent,
		type CardSquareItem
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		chapters,
		decksDrawing
	}: {
		chapters: ReturnType<typeof weaknessChapters>;
		/** The decks behind a weakness's count. */
		decksDrawing: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
	const openDecks = ({ code, count }: CardSquareItem) =>
		count && modal.available
			? () => modal.open(cardDecksContent(code, decksDrawing(code), m.cards_weakness_drawn_by))
			: undefined;
</script>

{#if chapters.length}
	<div class="@container space-y-4">
		{#each chapters as ch (ch.chapter)}
			<section>
				<SectionLabel>{chapterLabel(ch.chapter)}</SectionLabel>
				<div class="grid gap-3 @xl:grid-cols-2 @3xl:grid-cols-3">
					{#each ch.groups as g (g.key)}
						<div class="{PANEL} p-2.5">
							<p class="mb-2 flex items-center gap-1.5 text-sm">
								{#if isSingleProduct(g.key)}
									<span class="text-primary-600 dark:text-primary-300 shrink-0">
										<ProductIcon product={g.key as Product} />
									</span>
								{/if}
								<span class="text-primary-800 dark:text-primary-100 min-w-0 truncate font-semibold"
									>{productGroupLabel(g.key)}</span
								>
								<span class="text-primary-500 shrink-0 text-xs tabular-nums"
									>{g.drawn}/{g.items.length}</span
								>
							</p>
							<CardSquares items={g.items} action={openDecks} />
						</div>
					{/each}
				</div>
			</section>
		{/each}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_weaknesses_none_owned()}</WidgetEmpty>
{/if}
