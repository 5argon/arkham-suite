<!--
@component
The standard button: a label, an icon, or both. A function runs on click, a URL makes it a link.
-->
<script lang="ts">
	import clsx from 'clsx';
	import type { Snippet } from 'svelte';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import { resolveLinkTarget } from './link-target.js';
	import HoverTooltip from '../tooltip/HoverTooltip.svelte';

	interface Prop {
		label: string;
		/** URL to navigate to (renders as <a> tag for SEO) or custom click handler (renders as <button>) */
		onClick: string | (() => void);

		icon?: FaIconType;
		/** Any other graphic in the icon's place, such as a scenario's set icon. */
		mark?: Snippet;
		/** As wide as its container, with its content at the start: a choice in a list. */
		fullWidth?: boolean;

		/**
		 * Rely on only {@link icon} for the graphic.
		 * The {@link label} is always required, but it turns into a hover tooltip (and the accessible
		 * name) if {@link hideLabel} is true.
		 */
		hideLabel?: boolean;

		highlighted?: boolean;
		danger?: boolean;
		disabled?: boolean;
		/** HTML button type. Defaults to "button" to prevent accidental form submission. Use "submit" for form submit buttons. */
		type?: 'button' | 'submit' | 'reset';
		/** Associates the button with a form element by its id, allowing it to submit a form it is not a descendant of. */
		form?: string;
		/** When {@link onClick} is a URL, open it in a new tab. External (http) links already open in a new tab regardless. */
		newTab?: boolean;
	}
	const {
		icon,
		mark,
		fullWidth,
		label,
		onClick,
		hideLabel,
		highlighted,
		danger,
		disabled,
		type = 'button',
		form,
		newTab
	}: Prop = $props();
	const hasText = $derived(!hideLabel);
	const paddingClass = $derived(hasText ? 'px-3' : 'px-1');
	const widthClass = $derived(fullWidth ? 'w-full justify-start text-left' : 'justify-center');
	const link = $derived(resolveLinkTarget(onClick, newTab));
	const { href, target, rel, clickHandler } = $derived(link);
	const isLink = $derived(href !== undefined);
	const hiddenLabel = $derived(hideLabel ? label : undefined);
	const colorClass = $derived(
		highlighted
			? 'border-secondary-600 dark:border-secondary-500 bg-secondary-200 dark:bg-secondary-800'
			: danger
				? 'border-red-400 bg-red-200 dark:border-red-500 dark:bg-red-900'
				: 'border-primary-400 dark:border-primary-500 bg-primary-100 dark:bg-primary-800'
	);
	let element: HTMLElement | null = $state(null);
	let tooltipVisible = $state(false);
	const showTooltip = () => {
		if (hideLabel) tooltipVisible = true;
	};
	const hideTooltip = () => {
		tooltipVisible = false;
	};
	const baseClasses =
		'inline-flex cursor-pointer items-center space-x-2 rounded border py-1 shadow-md hover:brightness-105 active:brightness-100 dark:text-white dark:hover:brightness-110 dark:active:brightness-125 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 disabled:active:brightness-100';
</script>

{#snippet insideButton()}
	<span
		class={clsx('flex items-center gap-1', fullWidth ? 'justify-start gap-2' : 'justify-center')}
	>
		{#if icon !== undefined}
			<FaIcon duotone {danger} {icon} />
		{/if}
		{@render mark?.()}
		{#if !hideLabel}
			<span
				class={clsx(
					highlighted
						? 'text-secondary-800 dark:text-secondary-200'
						: 'text-primary-800 dark:text-primary-200'
				)}>{label}</span
			>
		{/if}
	</span>
{/snippet}

{#if isLink}
	<a
		bind:this={element}
		{href}
		{target}
		{rel}
		aria-label={hiddenLabel}
		onmouseenter={showTooltip}
		onmouseleave={hideTooltip}
		onfocus={showTooltip}
		onblur={hideTooltip}
		class={clsx(baseClasses, paddingClass, colorClass, widthClass)}
	>
		{@render insideButton()}
	</a>
{:else}
	<button
		bind:this={element}
		{type}
		{form}
		{disabled}
		aria-label={hiddenLabel}
		onmouseenter={showTooltip}
		onmouseleave={hideTooltip}
		onfocus={showTooltip}
		onblur={hideTooltip}
		onclick={() => {
			hideTooltip();
			clickHandler?.();
		}}
		class={clsx(baseClasses, paddingClass, colorClass, widthClass)}
	>
		{@render insideButton()}
	</button>
{/if}

{#if hideLabel}
	<HoverTooltip visible={tooltipVisible} referenceElement={element}>
		<span class="text-primary-900 dark:text-primary-100 text-sm whitespace-nowrap">{label}</span>
	</HoverTooltip>
{/if}
