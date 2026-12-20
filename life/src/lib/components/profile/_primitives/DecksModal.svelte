<!-- @component The decks behind a count, newest first, then how many more the profile doesn't show. Opened by DecksButton. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import DeckRows from './DeckRows.svelte';
	import type { DecksModalContent, DecksModalState } from './decks-modal.svelte';
	import WidgetNote from './WidgetNote.svelte';

	let { modal }: { modal: DecksModalState } = $props();

	/** The last content opened, kept while the modal fades out after closing. */
	let last: DecksModalContent | null = null;
	const shown = $derived.by(() => {
		if (modal.content) last = modal.content;
		return last;
	});
</script>

<Modal
	isOpen={modal.content !== null}
	onClose={modal.close}
	maxWidth="lg"
	title={shown?.title ?? ''}
>
	{#if shown}
		<p class="text-primary-600 dark:text-primary-300 mb-1 text-sm">
			{shown.summary}
		</p>
		<DeckRows
			decks={shown.decks.listed}
			campaigns={shown.decks.campaigns}
			figure={shown.decks.figure}
			traumaLine={shown.decks.traumaLine}
			investigatorLinks={shown.decks.investigatorLinks ?? true}
			onpick={modal.close}
		/>
		{#if shown.decks.hidden > 0}
			<WidgetNote>{m.cards_decks_hidden({ count: shown.decks.hidden })}</WidgetNote>
		{/if}
	{/if}
</Modal>
