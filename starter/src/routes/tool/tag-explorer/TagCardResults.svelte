<!--
@component
Cards of a Tag Explorer page, each linking to its card page. Grouping and sorting live in the URL.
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

	function applySettings(settings: GroupingSortingSettings) {
		refineHere(buildUrlForSettings(settings, page.url));
	}
</script>

{#if items.length > 0}
	<FlexibleCardDisplay
		cards={items}
		defaultViewMode="scans"
		hideChecklistMode
		initialSettings={searchParamsToSettings(page.url.searchParams)}
		onSettingsApply={applySettings}
		cardHref={(item) => cardHref(item.card.code)}
	/>
{/if}
