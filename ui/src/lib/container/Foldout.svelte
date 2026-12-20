<!--
@component
A titled panel whose content folds away behind its header.
`expanded` can be bound, or driven by the parent through `onToggle` (e.g. an
accordion where opening one closes the others). The content area has no
padding of its own.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import clsx from 'clsx';
	import FaIcon from '../icon/FaIcon.svelte';
	import { FaIconType } from '../icon/fa-icon-type.js';

	interface Prop {
		title: string;
		/**
		 * Small text under the title, still in the header.
		 */
		subtitle?: Snippet;
		expanded?: boolean;
		/**
		 * Called after the header is clicked, with the new state.
		 */
		onToggle?: (expanded: boolean) => void;
		/**
		 * Hide the content while folded instead of unmounting it, so components
		 * inside keep their state (e.g. a filter's choices).
		 */
		keepMounted?: boolean;
		/**
		 * Only folds where space is short: from the `md` breakpoint up it's always open, with no header
		 * or frame. The content is always mounted.
		 */
		openOnDesktop?: boolean;
		/**
		 * Rendered at the right end of the header.
		 */
		right?: Snippet;
		children: Snippet;
	}

	let {
		title,
		subtitle,
		expanded = $bindable(false),
		onToggle,
		keepMounted = false,
		openOnDesktop = false,
		right,
		children
	}: Prop = $props();
</script>

<div
	class={clsx(
		'border-primary-300 dark:border-primary-700 my-1 overflow-hidden rounded-lg border bg-white/50 dark:bg-black/30',
		openOnDesktop &&
			'md:my-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent md:dark:bg-transparent'
	)}
>
	<button
		type="button"
		class={clsx(
			'text-primary-900 dark:text-primary-100 hover:bg-primary-100 dark:hover:bg-primary-800 flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left',
			openOnDesktop && 'md:hidden'
		)}
		aria-expanded={expanded}
		onclick={() => {
			expanded = !expanded;
			onToggle?.(expanded);
		}}
	>
		<span class={clsx('flex gap-2', subtitle ? 'items-start' : 'items-center')}>
			<span class="text-primary-600 dark:text-primary-400 w-4 shrink-0">
				<FaIcon icon={expanded ? FaIconType.FoldoutDown : FaIconType.FoldoutRight} />
			</span>
			<span>
				<span class="font-semibold">{title}</span>
				{#if subtitle}
					<span class="block text-sm">{@render subtitle()}</span>
				{/if}
			</span>
		</span>
		{#if right}
			{@render right()}
		{/if}
	</button>
	{#if expanded || keepMounted || openOnDesktop}
		<div
			class={clsx(
				'border-primary-200 dark:border-primary-700 border-t',
				!expanded && 'hidden',
				openOnDesktop && 'md:block md:border-t-0'
			)}
		>
			{@render children()}
		</div>
	{/if}
</div>
