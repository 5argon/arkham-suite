<!--
@component
A deck on record as the compact deck banner, with what the page knows about it in the footer. Its
title opens it, unless it was recorded without a decklist.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { DeckBanner } from '@5argon/arkham-life-ui';
	import { deckFrontCode, investigatorName } from '$lib/campaign/decks/card-identity';
	import { createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import { deckPreview } from '$lib/components/archive/edit/deck-records';
	import { chainName } from '$lib/database/deck-list';
	import type { DeckRecord } from '$lib/database/document';

	interface Props {
		deck: Pick<DeckRecord, 'investigator' | 'versions'>;
		onOpen?: () => void;
		/** The packs and interesting cards of the latest version. */
		showHighlights?: boolean;
		footer: Snippet;
		/** Where the packs and interesting cards go, for a deck recorded without its cards. */
		aside?: Snippet;
	}
	let { deck, onOpen, showHighlights = false, footer, aside }: Props = $props();

	const cardResolver = createCardResolver();
	const preview = $derived(deckPreview(deck, cardResolver, loadAllTabooLists()));
</script>

{#if preview}
	<DeckBanner
		deck={preview}
		{cardResolver}
		mode="campaign"
		small
		fluid
		{showHighlights}
		{aside}
		onClick={deck.versions.length ? onOpen : undefined}
		{footer}
	/>
{:else}
	<!-- Unreadable deck data. -->
	<div
		class="border-primary-300 dark:border-primary-600 border bg-white/50 shadow-lg dark:bg-black/30"
	>
		<p class="truncate px-2 text-black dark:text-white">
			{chainName(deck.versions) || investigatorName(deckFrontCode(deck.investigator))}
		</p>
		<div class="px-2 py-1">{@render footer()}</div>
	</div>
{/if}
