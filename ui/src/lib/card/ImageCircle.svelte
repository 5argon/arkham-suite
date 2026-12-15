<!--
@component
A picture in a round frame: a thick outer border, a thin accent border, then a thin white border.
CardCircle draws a card's avatar through it in the card's class colours. On its own it is framed in
the primary colour, for a picture that isn't a card, like someone's picture from another site.
-->
<script lang="ts">
	import clsx from 'clsx';

	interface Prop {
		src: string;
		alt: string;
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
		/** The outer border's colour classes. */
		borderClass?: string;
		/** The thin accent border's colour class. */
		accentClass?: string;
	}

	const {
		src,
		alt,
		greyedOut = false,
		shape = 'circle',
		size = 'sm',
		borderClass = 'border-primary-600 dark:border-primary-400',
		accentClass = 'border-primary-500'
	}: Prop = $props();
	const roundClass = $derived(shape === 'circle' ? 'rounded-full' : 'rounded-[25%]');
	const sizeClass = $derived(
		{
			xs: 'h-4 w-4',
			sm: 'h-6 w-6',
			md: 'h-10 w-10',
			lg: 'h-16 w-16',
			xl: 'h-24 w-24'
		}[size]
	);
	const outerBorderClass = $derived(
		size === 'xs' ? 'border' : size === 'lg' || size === 'xl' ? 'border-4' : 'border-2'
	);
</script>

<!-- outer: thick border -->
<span
	class={clsx(
		'inline-flex shrink-0',
		roundClass,
		outerBorderClass,
		borderClass,
		greyedOut && 'opacity-20'
	)}
>
	<!-- middle: thin accent border -->
	<span class={clsx('block border', roundClass, accentClass)}>
		<!-- inner: thin white border + clip to shape -->
		<span class={clsx('block overflow-hidden border border-white', roundClass)}>
			<img class={clsx('block object-cover', sizeClass)} {src} {alt} />
		</span>
	</span>
</span>
