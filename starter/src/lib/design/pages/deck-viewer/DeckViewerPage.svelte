<script lang="ts">
	import {
		BorderedContainer,
		Button,
		DeckBanner,
		DeckDisplay,
		FaIconType,
		ImportDecksModal,
		MarginFull,
		Modal,
		PageLead
	} from '@5argon/arkham-life-ui';
	import { CardResolver, type Deck, deck as deckUtils } from '@5argon/arkham-kohaku';
	import { getAllCards, loadAllTabooLists } from '$lib/card-data';
	import { compressDeckProtobuf } from '$lib/utility/deck-compress';
	import * as m from '$lib/paraglide/messages.js';
	import { browser } from '$app/env';

	interface Props {
		preLoadedDeck: Deck | null;
	}

	const { preLoadedDeck }: Props = $props();

	const allCards = getAllCards();
	const tabooLists = loadAllTabooLists();
	const cardResolver = new CardResolver(allCards);

	let showImportModal = $state(false);
	let localImportedDeck = $state<Deck | null>(null);
	let deckModalDeck = $state<Deck | null>(null);
	let isExportView = $state(false);

	// Use preLoadedDeck if available, otherwise use the locally imported deck
	let displayDeck = $derived(localImportedDeck ?? preLoadedDeck);

	// Generate share URL lazily — only called when the export modal is opened
	function getShareUrl(): string | undefined {
		if (!displayDeck?.compressedJson) return undefined;
		try {
			const ahdbDeck = deckUtils.decompressDeck(displayDeck.compressedJson);
			const protobufCompressed = compressDeckProtobuf(ahdbDeck);
			const baseUrl = window.location.origin;
			return `${baseUrl}/deck/view?json=${encodeURIComponent(protobufCompressed)}`;
		} catch (error) {
			console.error('Failed to generate share URL:', error);
			return undefined;
		}
	}

	function handleImportDeck(decks: Deck[]) {
		if (decks.length > 0) {
			localImportedDeck = decks[0];
			// Update URL with deck ID
			if (browser && localImportedDeck) {
				const deckId = localImportedDeck.id.toString();
				const newUrl = `/deck/view?id=${deckId}`;
				// Use history.pushState to update URL without navigation
				window.history.pushState({}, '', newUrl);
			}
		}
		showImportModal = false;
	}
</script>

<svelte:head>
	<title>{m.deck_viewer_page_title()}</title>
</svelte:head>

<MarginFull>
	{#if !isExportView}
		<PageLead
			description={m.deck_viewer_description()}
			title={m.resource_deck_viewer_title()}
		/>
	{/if}

	{#if displayDeck === null}
		<BorderedContainer>
			<div class="flex flex-col items-center gap-4 py-8">
				<Button
					icon={FaIconType.Import}
					label={m.deck_import_deck()}
					onClick={() => (showImportModal = true)}
				/>
			</div>
		</BorderedContainer>
	{:else}
		{#if !isExportView}
			<div class="flex justify-center mb-4 gap-2">
				<Button label={m.deck_view_different_deck()} onClick={() => (showImportModal = true)} />
			</div>
		{/if}

		<DeckDisplay toolbar deck={displayDeck} {cardResolver} bind:showExportView={isExportView} {getShareUrl} />
	{/if}
</MarginFull>

<ImportDecksModal
	{cardResolver}
	confirmButtonText={m.deck_import_deck()}
	isOpen={showImportModal}
	limit={1}
	onClose={() => (showImportModal = false)}
	onConfirm={handleImportDeck}
	taboos={tabooLists}
/>

{#if deckModalDeck !== null}
	<Modal isOpen={true} onClose={() => (deckModalDeck = null)}>
		<DeckBanner deck={deckModalDeck} {cardResolver} />
	</Modal>
{/if}
