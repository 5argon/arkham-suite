<!--
@component
A product as a graphic button, with its art, icon, colors and what kind of product it is.
-->
<script lang="ts">
	import { ProductIcon } from '@5argon/arkham-icon';
	import {
		color,
		Product,
		productChapterOneInvestigatorExpansions,
		productChapterTwoInvestigatorExpansions,
		productDeckbuildingExpansions,
		productInvestigatorDeck,
		productInvestigatorStarterDeck
	} from '@5argon/arkham-kohaku';
	import { m as stringMessages, u as stringUtils } from '@5argon/arkham-string';

	import { productImageUrl } from './campaign.js';
	import GraphicButton from '../button/GraphicButton.svelte';

	interface Prop {
		product: Product;
		/**
		 * A function runs on click, a string is a link.
		 */
		onClick: (() => void) | string;
		/**
		 * Makes it a toggle. Omit for a plain button.
		 */
		active?: boolean;
		locked?: boolean;
	}
	const { product, onClick, active, locked }: Prop = $props();

	/**
	 * The kinds of product that are named after something else, like an investigator or a campaign.
	 */
	const kinds: [readonly Product[], () => string][] = [
		[productInvestigatorDeck, stringMessages.productTypeInvestigatorDeck],
		[productInvestigatorStarterDeck, stringMessages.productTypeInvestigatorStarterDeck],
		[productDeckbuildingExpansions, stringMessages.productTypeDeckbuildingExpansion],
		[productChapterOneInvestigatorExpansions, stringMessages.productTypeInvestigatorExpansion],
		[productChapterTwoInvestigatorExpansions, stringMessages.productTypeInvestigatorExpansion]
	];
	const subtext = $derived(kinds.find(([products]) => products.includes(product))?.[1]());
</script>

<GraphicButton
	small
	{locked}
	text={stringUtils.productName(product, true)}
	{subtext}
	graphic={productImageUrl(product)}
	accentColor={color.getColor(color.productToColors(product), 950, false)}
	{active}
	{onClick}
>
	<ProductIcon {product} />
</GraphicButton>
