<script lang="ts">
	import DeckViewerPage from '$lib/design/pages/deck-viewer/DeckViewerPage.svelte';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
</script>

<OpenGraph
	description={m.resource_deck_viewer_description()}
	image="image/resource/deck.webp"
	title={m.resource_deck_viewer_title()}
	url="/deck/view"
/>

<DeckViewerPage preLoadedDeck={data.preLoadedDeck} />
