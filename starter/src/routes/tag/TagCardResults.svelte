<!--
@component
Cards of a Tag Explorer page, each linking to its card page and showing its text when pointed at, by type,
class, name and level, or in box order, unless the URL's grouping and sorting say otherwise.
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import {
		buildUrlForSettings,
		FlexibleCardDisplay,
		searchParamsToSettings,
		type GroupingSortingSettings
	} from '@5argon/arkham-life-ui';
	import { page } from '$app/state';
	import { refineHere } from '$lib/navigation/go-sideways';
	import { cardHref } from '$lib/tag-explorer';

	interface Prop {
		cards: readonly Card[];
		/** Show how many copies of each are in its pack. */
		copies?: boolean;
		/** In the order they come out of their box, for the cards of one pack. */
		boxOrder?: boolean;
	}
	const { cards, copies = false, boxOrder = false }: Prop = $props();

	const items = $derived(cards.map((card) => ({ card, quantity: copies ? card.quantity : 1 })));

	/** Box order is class, level, type, then where they are in it. By type, class, name and level, the levels
	 *  of a card from different boxes are side by side. */
	const defaultSettings: GroupingSortingSettings = $derived({
		grouping: [],
		sortingOrder: boxOrder ? ['box-order'] : ['type', 'class', 'name', 'level']
	});
	const initialSettings = $derived.by(() => {
		const fromUrl = searchParamsToSettings(page.url.searchParams);
		return fromUrl.grouping.length > 0 || fromUrl.sortingOrder.length > 0
			? fromUrl
			: defaultSettings;
	});

	function applySettings(settings: GroupingSortingSettings) {
		refineHere(buildUrlForSettings(settings, page.url));
	}
</script>

{#if items.length > 0}
	<FlexibleCardDisplay
		cards={items}
		defaultViewMode="scans"
		hideChecklistMode
		{defaultSettings}
		{initialSettings}
		onSettingsApply={applySettings}
		cardHref={(item) => cardHref(item.card.code)}
		cardLinks
	/>
{/if}
