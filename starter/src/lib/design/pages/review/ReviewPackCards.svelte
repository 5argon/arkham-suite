<!--
@component
Every card of the pack as squares, the one they're on marked. Pressing another goes to its page in
place of this one, so the back button still leads where it did.
-->
<script lang="ts">
	import {
		type CardItem,
		CardSquareGrid,
		Modal,
		type RecursivelyGroupedCardItem,
		ReviewCounts
	} from '@5argon/arkham-life-ui';

	import { goSideways } from '$lib/navigation/go-sideways';
	import type { ReviewPackCard } from '$lib/server/reviews';

	interface Prop {
		isOpen: boolean;
		onClose: () => void;
		/**
		 * The pack's, or what lists the cards when they aren't from one pack.
		 */
		name: string;
		cards: ReviewPackCard[];
		/**
		 * The page they're on.
		 */
		currentCode: string;
		cardHref: (code: string) => string;
	}
	const { isOpen, onClose, name, cards, currentCode, cardHref }: Prop = $props();

	const pageOf = $derived(new Map(cards.map(({ card, code }) => [card.code, code])));
	const groups: RecursivelyGroupedCardItem[] = $derived([
		{ name: '', items: cards.map(({ card }) => ({ card, quantity: 1, id: card.code })) }
	]);
	const pageCodeOf = (item: CardItem) => pageOf.get(item.card.code) ?? item.card.code;
	const countsOf = $derived(new Map(cards.map(({ card, counts }) => [card.code, counts])));

	function handleLinkClick(event: MouseEvent, item: CardItem) {
		// Opening it in another tab or window is left to the browser.
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onClose();
		const code = pageCodeOf(item);
		if (code !== currentCode) goSideways(cardHref(code));
	}
</script>

{#snippet cardFooter(item: CardItem)}
	{@const counts = countsOf.get(item.card.code)}
	{#if counts}
		<ReviewCounts {counts} />
	{/if}
{/snippet}

<Modal {isOpen} maxWidth="lg" {onClose} title={name}>
	<CardSquareGrid
		{cardFooter}
		cardHref={(item) => cardHref(pageCodeOf(item))}
		{groups}
		isCurrent={(item) => pageCodeOf(item) === currentCode}
		onLinkClick={handleLinkClick}
	/>
</Modal>
