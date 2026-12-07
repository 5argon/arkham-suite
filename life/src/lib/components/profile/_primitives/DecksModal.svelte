<!-- @component The decks behind a count, newest first, then how many more the profile doesn't show. Opened by DecksButton. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import DeckRows from './DeckRows.svelte';
	import type { DecksModalState } from './decks-modal.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let { modal }: { modal: DecksModalState } = $props();

	const decks = $derived(modal.content?.decks ?? null);
</script>

{#if modal.content && decks}
	<Modal isOpen onClose={modal.close} maxWidth="lg" title={modal.content.title}>
		<p class="text-primary-600 dark:text-primary-300 mb-1 text-sm">
			{modal.content.summary}
		</p>
		<DeckRows
			decks={decks.listed}
			campaigns={decks.campaigns}
			figure={decks.figure}
			traumaLine={decks.traumaLine}
			onpick={modal.close}
		/>
		{#if decks.hidden > 0}
			<WidgetNote>{m.cards_decks_hidden({ count: decks.hidden })}</WidgetNote>
		{/if}
	</Modal>
{/if}
