<!--
@component
Circular profile icon for a card.
Layers mirror CardSquare (class-colored outer border → accent border → white border → image)
but with full rounded shape and no level pips, drawn by ImageCircle. The `rounded` shape keeps the
same layers as a rounded square, for icons that should read as a thing rather than a person.
-->
<script lang="ts">
	import { getCardImagePath } from './image.js';
	import { getCardFrameAccentClass, getCardFrameClass } from './coloring.js';
	import type { Card } from '@5argon/arkham-kohaku';
	import ImageCircle from './ImageCircle.svelte';

	interface Prop {
		card: Pick<Card, 'code' | 'name' | 'cardClass'>;
		greyedOut?: boolean;
		/**
		 * Default `circle`.
		 */
		shape?: 'circle' | 'rounded';
		/**
		 * Image edge length. Default `sm` (1.5rem).
		 * `xs` 1rem, `md` 2.5rem, `lg` 4rem, `xl` 6rem.
		 */
		size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
	}

	const { card, greyedOut = false, shape = 'circle', size = 'sm' }: Prop = $props();
	const completePath = $derived(getCardImagePath(card.code, 'square'));

	const borderColorClass = $derived(getCardFrameClass(card));
	const borderAccentClass = $derived(getCardFrameAccentClass(card));
</script>

<ImageCircle
	src={completePath}
	alt={card.name}
	{greyedOut}
	{shape}
	{size}
	borderClass={borderColorClass}
	accentClass={borderAccentClass}
/>
