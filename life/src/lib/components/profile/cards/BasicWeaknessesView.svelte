<!-- @component Every basic weakness there is to draw as a card square, lit with the times it was drawn: the share drawn of them all, then by chapter and product, each product with the share of its weaknesses drawn. Each square hovers to its card line, and clicking a lit one opens the decks, or does `action`. -->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import type { CardCode, Product } from '@5argon/arkham-kohaku';
	import { sharePercent, type weaknessChapters } from '$lib/campaign/decks/card-views';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		chapterLabel,
		isSingleProduct,
		productGroupLabel
	} from '$lib/campaign/decks/product-groups';
	import {
		CardSquares,
		CoverageBox,
		DecksModal,
		DecksModalState,
		SectionLabel,
		UsedShare,
		WidgetEmpty,
		cardDecksContent,
		type CardSquareItem
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		chapters,
		decksDrawing,
		action
	}: {
		chapters: ReturnType<typeof weaknessChapters>;
		/** The decks behind a weakness's count. */
		decksDrawing?: (code: CardCode) => CountedDecks;
		/** What pressing a square does, in place of opening the decks. */
		action?: (item: CardSquareItem) => (() => void) | undefined;
	} = $props();

	/** "40% drawn (2 / 5)" in place of the cards' "used". */
	const drawnText = (played: number, total: number) =>
		m.cards_weakness_coverage({ played, total, percent: sharePercent({ played, total }) });
	const groups = $derived(chapters.flatMap((ch) => ch.groups));
	// A weakness printed in several boxes shows in each, and counts once here.
	const weaknesses = $derived(
		new Map(groups.flatMap((g) => g.items.map((i) => [i.code, i] as const)))
	);
	const drawn = $derived([...weaknesses.values()].filter((i) => i.count).length);
	const total = $derived(weaknesses.size);

	const modal = new DecksModalState();
	const openDecks = ({ code, count }: CardSquareItem) =>
		count && modal.available && decksDrawing
			? () => modal.open(cardDecksContent(code, decksDrawing(code), m.cards_weakness_drawn_by))
			: undefined;
</script>

{#if chapters.length}
	<div class="@container space-y-4">
		<UsedShare played={drawn} {total} text={drawnText(drawn, total)} frames />
		{#each chapters as ch (ch.chapter)}
			<section>
				<SectionLabel>{chapterLabel(ch.chapter)}</SectionLabel>
				<div class="grid gap-3 @xl:grid-cols-2 @3xl:grid-cols-3">
					{#each ch.groups as g (g.key)}
						<CoverageBox class="p-2.5">
							<div class="mb-2">
								<UsedShare
									played={g.drawn}
									total={g.items.length}
									text={drawnText(g.drawn, g.items.length)}
									small
									brief
									under
									frames
								>
									{#snippet lead()}
										<span
											class="text-primary-800 dark:text-primary-100 flex items-center gap-1.5 font-semibold"
										>
											{#if isSingleProduct(g.key)}
												<span class="text-primary-600 dark:text-primary-300 shrink-0">
													<ProductIcon product={g.key as Product} />
												</span>
											{/if}
											<span class="min-w-0 truncate">{productGroupLabel(g.key)}</span>
										</span>
									{/snippet}
								</UsedShare>
							</div>
							<CardSquares items={g.items} action={action ?? openDecks} />
						</CoverageBox>
					{/each}
				</div>
			</section>
		{/each}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_weaknesses_none_owned()}</WidgetEmpty>
{/if}
