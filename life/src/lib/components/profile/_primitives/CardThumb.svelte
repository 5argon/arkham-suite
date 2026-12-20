<!-- @component A bordered thumbnail of a card (by `code`) or any image (by `src`); the name's initials when the image is missing. -->
<script lang="ts">
	import { getCardImagePath } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';

	let {
		code,
		src,
		alt,
		title,
		tone = 'primary',
		objectTop = false,
		size = 'h-16 w-16',
		dim = false
	}: {
		code?: string;
		src?: string;
		/** Defaults to the card's name. */
		alt?: string;
		/** Native tooltip; defaults to `alt`. */
		title?: string;
		tone?: 'primary' | 'danger';
		objectTop?: boolean;
		/** Tailwind height and width classes. */
		size?: string;
		/** Greyed out: never met, never earned. */
		dim?: boolean;
	} = $props();

	let failed = $state(false);

	const name = $derived(alt ?? (code ? (cardByCode(code)?.name ?? '') : ''));
	const initials = $derived(
		name
			.split(/\s+/)
			.map((w) => w[0] ?? '')
			.join('')
			.slice(0, 2)
			.toUpperCase()
	);
	const border = $derived(
		tone === 'danger'
			? 'border-red-300 dark:border-red-700'
			: 'border-primary-300 dark:border-primary-600'
	);
	const frame = $derived(
		`${size} ${border} shrink-0 rounded border shadow ${dim ? 'opacity-40 grayscale' : ''}`
	);
</script>

{#if failed}
	<span
		role="img"
		aria-label={name}
		title={title ?? name}
		class="{frame} text-primary-500 dark:text-primary-300 flex items-center justify-center text-xs font-semibold"
		>{initials}</span
	>
{:else}
	<img
		src={src ?? (code ? getCardImagePath(code, 'square') : '')}
		alt={name}
		title={title ?? name}
		loading="lazy"
		onerror={() => (failed = true)}
		class="{frame} object-cover {objectTop ? 'object-top' : ''}"
	/>
{/if}
