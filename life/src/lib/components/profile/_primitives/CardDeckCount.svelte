<!-- @component A card's count that opens its widget's DecksModal with the decks that ran it. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import { cardByCode } from '$lib/card-data';
	import { cardLabel } from '$lib/campaign/decks/card-views';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import DecksButton from './DecksButton.svelte';
	import { cardDecksContent, type DecksModalState } from './decks-modal.svelte';
	import { COUNT_MUTED } from './tones';

	let {
		code,
		text,
		modal,
		decksRunning,
		class: tone = `${COUNT_MUTED} font-semibold`
	}: {
		code: string;
		/** The count as shown: "×5", "3 of 3". */
		text: string;
		modal: DecksModalState;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
		/** The look of the count. */
		class?: string;
	} = $props();

	const card = $derived(cardByCode(code));
	const title = $derived(card ? cardLabel(card) : code);
</script>

<DecksButton
	label="{title}: {text}"
	{modal}
	content={() => cardDecksContent(code, decksRunning(code))}
	class={tone}
>
	{text}
</DecksButton>
