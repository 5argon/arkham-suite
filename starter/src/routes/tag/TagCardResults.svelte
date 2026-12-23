<!--
@component
Cards of a Tag Explorer page, each linking to its card page and showing its text when pointed at, in box
order unless the URL's grouping and sorting say otherwise.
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
	}
	const { cards, copies = false }: Prop = $props();

	const items = $derived(cards.map((card) => ({ card, quantity: copies ? card.quantity : 1 })));

	/** The order cards come out of a box: class, level, type, then where they are in it. */
	const defaultSettings: GroupingSortingSettings = { grouping: [], sortingOrder: ['box-order'] };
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
