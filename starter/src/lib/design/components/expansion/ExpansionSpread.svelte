<script lang="ts">
	import {
		Button,
		GraphicButton,
		PageLead,
		productImageUrl,
		SectionSeparator
	} from '@5argon/arkham-life-ui';
	import {
		color,
		productChapterOneInvestigatorExpansions,
		productCoreSets,
		productCoreSetsChapterOne,
		productCoreSetsChapterTwo,
		productInvestigatorDeck,
		productInvestigatorStarterDeck,
		productOther,
		productReturnTo,
		type Product
	} from '@5argon/arkham-kohaku';
	import { m as stringMessages, u } from '@5argon/arkham-string';
	import ProductTiles from '$lib/design/components/product/ProductTiles.svelte';
	import RewardSetButton from '$lib/design/components/product/RewardSetButton.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { productToExploreRoute } from '$lib/utility/product';
	import { rewardRoute } from '$lib/utility/reward';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { slide } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	interface Prop {
		/**
		 * Chapter Two rotating products that have cards to show.
		 */
		rotatingProducts: Product[];
		/**
		 * Shows the Reward cards tile.
		 */
		hasRewardCards: boolean;
	}
	const { rotatingProducts, hasRewardCards }: Prop = $props();

	let innerWidth = $state(0);
	let isLargeScreen = $derived(innerWidth >= 1024); // lg breakpoint

	function getSlideAxis() {
		return isLargeScreen ? 'x' : 'y';
	}
</script>

<svelte:window bind:innerWidth />

<PageLead
	description={m.resource_player_cards_description()}
	title={m.resource_player_cards_title()}
/>

<div class="flex justify-center">
	<Button label={m.player_view_by_environment()} onClick="/player/env" />
</div>

<SectionSeparator title={m.campaign_chapter_two()} />

<div class="flex gap-1">
	{#each productCoreSetsChapterTwo as product (product)}
		<div in:slide|global={{ duration: 200, axis: getSlideAxis(), easing: cubicOut }}>
			<GraphicButton
				text={u.productName(product)}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				small
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

<SectionSeparator inner title={stringMessages.productTypeInvestigatorDeck()} />

<div class="flex gap-1">
	{#each productInvestigatorDeck as product (product)}
		<div in:slide|global={{ duration: 250, delay: 150, easing: cubicOut }}>
			<GraphicButton
				small
				text={u.productName(product)}
				subtext={stringMessages.productTypeInvestigatorDeck()}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

{#if rotatingProducts.length > 0}
	<SectionSeparator inner title={m.common_rotating_expansions()} />
	<ProductTiles
		products={rotatingProducts}
		onClick={(product) => '/player/' + productToExploreRoute(product)}
	/>
{/if}

{#if hasRewardCards}
	<SectionSeparator inner title={stringMessages.playerCategoryReward()} />
	<div class="flex gap-1">
		<RewardSetButton onClick={'/player/' + rewardRoute} />
	</div>
{/if}

<SectionSeparator title={m.campaign_chapter_one()} />

<div class="flex gap-1">
	{#each productCoreSetsChapterOne as product (product)}
		<div in:slide|global={{ duration: 200, axis: getSlideAxis(), easing: cubicOut }}>
			<GraphicButton
				text={u.productName(product)}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				small
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

<SectionSeparator inner title={stringMessages.productTypeInvestigatorExpansion()} />

<div class="flex gap-1">
	{#each productChapterOneInvestigatorExpansions as product (product)}
		<div in:slide|global={{ duration: 200, delay: 50, easing: cubicOut }}>
			<GraphicButton
				text={u.productName(product, true)}
				subtext={stringMessages.productTypeInvestigatorExpansion()}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				small
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

<SectionSeparator inner title={stringMessages.productTypeInvestigatorStarterDeck()} />

<div class="flex gap-1">
	{#each productInvestigatorStarterDeck as product (product)}
		<div in:slide|global={{ duration: 250, delay: 150, easing: cubicOut }}>
			<GraphicButton
				small
				text={u.productName(product)}
				subtext={stringMessages.productTypeInvestigatorStarterDeck()}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>


<SectionSeparator inner title="Return To" />

<div class="flex gap-1">
	{#each productReturnTo as product (product)}
		<div in:slide|global={{ duration: 250, delay: 200, easing: cubicOut }}>
			<GraphicButton
				text={u.productName(product, true)}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				small
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

<SectionSeparator inner title={m.common_other()} />

<div class="flex gap-1">
	{#each productOther as product (product)}
		<div in:slide|global={{ duration: 250, delay: 200, easing: cubicOut }}>
			<GraphicButton
				text={u.productName(product, true)}
				graphic={productImageUrl(product)}
				accentColor={color.getColor(color.productToColors(product), 950, false)}
				small
				onClick={'/player/' + productToExploreRoute(product)}
			>
				<ProductIcon {product} />
			</GraphicButton>
		</div>
	{/each}
</div>

<style>
	.flex {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		margin: 8px 0px;
	}
</style>
