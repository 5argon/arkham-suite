<!--
@component
A button that looks like a line of text, for small actions inside or beside other text.
-->
<script lang="ts">
	import clsx from 'clsx';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import { resolveLinkTarget } from './link-target.js';

	interface Prop {
		label: string;
		/** URL to navigate to (renders an `<a>`) or a click handler (renders a `<button>`). */
		onClick: string | (() => void);
		icon?: FaIconType;
		/** `default` uses the secondary accent; `warning` is amber for mildly destructive actions. */
		tone?: 'default' | 'warning';
		size?: 'xs' | 'sm';
		disabled?: boolean;
		/** HTML button type. Defaults to "button" to avoid accidental form submission. */
		type?: 'button' | 'submit' | 'reset';
		/** When {@link onClick} is a URL, open it in a new tab. External (http) links always do. */
		newTab?: boolean;
	}
	const {
		label,
		onClick,
		icon,
		tone = 'default',
		size = 'sm',
		disabled,
		type = 'button',
		newTab
	}: Prop = $props();

	const { href, target, rel, clickHandler } = $derived(resolveLinkTarget(onClick, newTab));

	const toneClass = $derived(
		tone === 'warning'
			? 'text-amber-600 hover:text-amber-700 active:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 dark:active:text-amber-200'
			: 'text-secondary-600 hover:text-secondary-700 active:text-secondary-800 dark:text-secondary-400 dark:hover:text-secondary-300 dark:active:text-secondary-200'
	);
	const classes = $derived(
		clsx(
			'inline-flex cursor-pointer items-center gap-1 rounded hover:underline disabled:cursor-not-allowed disabled:opacity-50',
			size === 'xs' ? 'text-xs' : 'text-sm',
			toneClass
		)
	);
</script>

{#if href !== undefined}
	<a {href} {target} {rel} class={classes}>
		{#if icon !== undefined}<FaIcon duotone {icon} />{/if}
		{label}
	</a>
{:else}
	<button {type} {disabled} onclick={() => clickHandler?.()} class={classes}>
		{#if icon !== undefined}<FaIcon duotone {icon} />{/if}
		{label}
	</button>
{/if}
