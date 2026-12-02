<!-- @component A count of decks that opens its widget's DecksModal with them; plain text where the profile keeps them closed. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { DecksModalContent, DecksModalState } from './decks-modal.svelte';

	let {
		label,
		modal,
		content,
		class: klass = '',
		children
	}: {
		/** What it counts, for a screen reader. */
		label: string;
		modal: DecksModalState;
		/** Built when pressed. */
		content: () => DecksModalContent;
		class?: string;
		children: Snippet;
	} = $props();
</script>

{#if modal.available}
	<button
		type="button"
		aria-haspopup="dialog"
		aria-label={label}
		onclick={() => modal.open(content())}
		class="{klass} cursor-pointer tabular-nums underline decoration-dotted decoration-1 underline-offset-4 hover:opacity-70"
	>
		{@render children()}
	</button>
{:else}
	<span class="{klass} tabular-nums">{@render children()}</span>
{/if}
