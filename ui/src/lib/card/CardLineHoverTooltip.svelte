<!--
@component
A tooltip that displays a CardLine with its card type, hideStrip and no quantity inside a rounded frame.
Uses Floating UI for robust positioning that works correctly with browser zoom.
Keep it mounted and switch `visible`, keeping the last card after hiding, so it animates in and out.
-->
<script lang="ts">
	import type { Card } from '@5argon/arkham-kohaku';
	import CardLine from './CardLine.svelte';
	import HoverTooltip from '../tooltip/HoverTooltip.svelte';

	interface Prop {
		card?: Card | null;
		quantity?: number;
		visible?: boolean;
		referenceElement?: HTMLElement | null;
	}

	const { card, quantity, visible = false, referenceElement }: Prop = $props();
</script>

<HoverTooltip {visible} {referenceElement}>
	{#if card}
		<CardLine {card} {quantity} hideStrip />
	{/if}
</HoverTooltip>
