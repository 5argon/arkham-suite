<!--
@component
Every pack with a tagged card, by chapter and kind like the player cards page, and a way to go straight to
one card.
-->
<script lang="ts">
	import {
		card as cardUtil,
		type Card,
		type Product,
		productChapterOneInvestigatorExpansions,
		productChapterTwo,
		productCoreSetsChapterOne,
		productCoreSetsChapterTwo,
		productInvestigatorDeck,
		productInvestigatorStarterDeck,
		productReturnTo
	} from '@5argon/arkham-kohaku';
	import { CardFormSingle, SectionSeparator } from '@5argon/arkham-life-ui';
	import { m as stringMessages } from '@5argon/arkham-string';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getAllCards } from '$lib/card-data';
	import ProductTiles from '$lib/design/components/product/ProductTiles.svelte';
	import RewardSetButton from '$lib/design/components/product/RewardSetButton.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { packByCode, packHref, packs } from '$lib/tag-explorer';
	import { rewardRoute } from '$lib/utility/reward';

	const allCards = getAllCards();
	const packOfProduct = new Map(
		packs().flatMap((pack) => (pack.product ? [[pack.product, pack] as const] : []))
	);
	const rewards = packByCode(rewardRoute)!;

	interface Shelf {
		/** Left out for the core sets, right under their chapter. */
		title?: string;
		products: readonly Product[];
	}
	const chapterOne: Shelf[] = [
		{ products: productCoreSetsChapterOne },
		{
			title: stringMessages.productTypeInvestigatorExpansion(),
			products: productChapterOneInvestigatorExpansions
		},
		{
			title: stringMessages.productTypeInvestigatorStarterDeck(),
			products: productInvestigatorStarterDeck
		},
		{ title: m.common_return_to(), products: productReturnTo }
	];
	const chapterTwo: Shelf[] = [
		{ products: productCoreSetsChapterTwo },
		{ title: stringMessages.productTypeInvestigatorDeck(), products: productInvestigatorDeck },
		{
			title: m.common_rotating_expansions(),
			products: productChapterTwo.filter(
				(product) =>
					!productCoreSetsChapterTwo.includes(product) && !productInvestigatorDeck.includes(product)
			)
		}
	];
	const shelved = new Set([...chapterOne, ...chapterTwo].flatMap(({ products }) => products));
	const other: Shelf = {
		title: m.common_other(),
		products: [...packOfProduct.keys()].filter((product) => !shelved.has(product))
	};

	const available = (shelves: Shelf[]): Shelf[] =>
		shelves
			.map((shelf) => ({ ...shelf, products: shelf.products.filter((p) => packOfProduct.has(p)) }))
			.filter(({ products }) => products.length > 0);
</script>

{#snippet cardCount(count: number)}
	<span class="text-primary-700 dark:text-primary-300 mb-2 text-xs">
		{m.tag_explorer_card_count({ count })}
	</span>
{/snippet}

{#snippet caption(product: Product)}
	{@render cardCount(packOfProduct.get(product)!.cards.length)}
{/snippet}

<div class="mb-6">
	<CardFormSingle
		cards={allCards}
		filter={cardUtil.playerCardsNonCampaignFilter}
		label={m.tag_explorer_jump_label()}
		onSelect={(card: Card) => goto(resolve('/tag-explorer/card/[code]', { code: card.code }))}
		placeholder={m.tag_explorer_jump_placeholder()}
	/>
</div>

{#snippet rows(shelves: Shelf[])}
	{#each available(shelves) as { title, products } (title)}
		{#if title}<SectionSeparator inner {title} />{/if}
		<!-- The tiles take the width the layout's MarginFull leaves out, as on /player. -->
		<div class="my-2 md:-mx-4 lg:-mx-16">
			<ProductTiles
				{caption}
				onClick={(product) => packHref(packOfProduct.get(product)!.code)}
				{products}
				wide
			/>
		</div>
	{/each}
{/snippet}

<SectionSeparator title={m.campaign_chapter_two()} />
{@render rows(chapterTwo)}
<SectionSeparator inner title={stringMessages.playerCategoryReward()} />
<div class="my-2 flex flex-col items-center">
	<RewardSetButton onClick={packHref(rewards.code)} />
	{@render cardCount(rewards.cards.length)}
</div>

<SectionSeparator title={m.campaign_chapter_one()} />
{@render rows([...chapterOne, other])}
