<!--
@component
Generic modal with dark overlay that can be closed with Escape or clicking the overlay, unless `locked`.
Its frame holds the title, the close button and the footer; the content sits inset on the page's own background and
pattern, so whatever is made for the page looks the same in it.
-->
<script lang="ts">
	import { lockPageScroll } from '../utility/scroll-lock.js';
	import type { Snippet } from 'svelte';
	import clsx from 'clsx';
	import { fade, scale } from 'svelte/transition';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import Button from '../button/Button.svelte';
	import * as m from '../paraglide/messages.js';

	interface Prop {
		isOpen: boolean;
		onClose: () => void;
		children: Snippet;
		footer?: Snippet;
		disableOverlayClose?: boolean;
		/** The user can't close it: no close button, and Escape or a click outside does nothing. Its
		 *  parent closes it when the work it waits on is done. */
		locked?: boolean;
		maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
		title?: string;
		/** Stays in the page while closed, hidden, and only shows when opened. On a page with a lot laid
		 *  out, like the Tag Explorer's front page, adding the modal holds back its first frame until
		 *  the fade is mostly over. Its content stays built and keeps where it was scrolled to. */
		keepMounted?: boolean;
	}

	const {
		isOpen,
		onClose,
		children,
		footer,
		disableOverlayClose = false,
		locked = false,
		maxWidth = 'md',
		title,
		keepMounted = false
	}: Prop = $props();

	const maxWidthClass = $derived(
		maxWidth === 'sm'
			? 'max-w-md'
			: maxWidth === 'md'
				? 'max-w-2xl'
				: maxWidth === 'lg'
					? 'max-w-4xl'
					: maxWidth === 'xl'
						? 'max-w-6xl'
						: 'max-w-[95vw]'
	);

	let modalElement: HTMLDivElement | undefined = $state();

	$effect(() => {
		if (isOpen && modalElement) {
			modalElement.focus();
		}
	});

	function handleKeydown(e: KeyboardEvent) {
		if (!disableOverlayClose && !locked && e.key === 'Escape') {
			e.stopPropagation();
			onClose();
		}
	}

	/** A drag that starts inside the dialog, like selecting text, and ends on the overlay still clicks
	 *  the overlay, so only a press that began on it closes the modal. */
	let pressedOverlay = false;

	function handleOverlayPointerDown(e: PointerEvent) {
		pressedOverlay = e.target === e.currentTarget;
	}

	function handleOverlayClick(e: MouseEvent) {
		if (!disableOverlayClose && !locked && pressedOverlay && e.target === e.currentTarget) {
			onClose();
		}
		pressedOverlay = false;
	}
</script>

{#snippet frame()}
	<div class="flex items-center gap-3 py-1.5 pr-1.5 pl-4">
		{#if title}
			<h3
				class="text-secondary-900 dark:text-secondary-100 min-w-0 flex-1 text-base leading-snug font-semibold sm:text-lg"
			>
				{title}
			</h3>
		{:else}
			<div class="flex-1"></div>
		{/if}
		{#if !locked}
			<Button label={m.button_close()} hideLabel onClick={onClose} icon={FaIconType.Clear} />
		{/if}
	</div>

	<div
		class="page-bg bg-primary-100 dark:bg-primary-900 border-primary-300/70 dark:border-primary-950 mx-1.5 flex-1 overflow-y-auto overscroll-contain rounded-md border p-4 sm:p-5 {footer
			? ''
			: 'mb-1.5'}"
	>
		{@render children()}
	</div>

	{#if footer}
		<div class="px-4 py-3">
			{@render footer()}
		</div>
	{/if}
{/snippet}

{#if keepMounted}
	<div
		bind:this={modalElement}
		class={clsx(
			'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 duration-200 ease-linear [--header-height:0px] [--page-text-inset:0px]',
			isOpen
				? 'visible opacity-100 transition-opacity'
				: 'invisible opacity-0 transition-[opacity,visibility]'
		)}
		inert={!isOpen}
		{@attach isOpen && lockPageScroll}
		onpointerdown={handleOverlayPointerDown}
		onclick={handleOverlayClick}
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		tabindex="-1"
	>
		<div
			class={clsx(
				'bg-primary-100 dark:bg-primary-900 border-primary-300 dark:border-primary-700 relative flex max-h-[90vh] w-full flex-col rounded-lg border shadow-xl transition-transform duration-200 ease-out',
				maxWidthClass,
				isOpen ? 'scale-100' : 'scale-95'
			)}
		>
			{@render frame()}
		</div>
	</div>
{:else if isOpen}
	<div
		bind:this={modalElement}
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 [--header-height:0px] [--page-text-inset:0px]"
		{@attach lockPageScroll}
		transition:fade={{ duration: 200 }}
		onpointerdown={handleOverlayPointerDown}
		onclick={handleOverlayClick}
		onkeydown={handleKeydown}
		role="dialog"
		aria-modal="true"
		tabindex="-1"
	>
		<div
			class="bg-primary-100 dark:bg-primary-900 border-primary-300 dark:border-primary-700 relative flex max-h-[90vh] w-full flex-col rounded-lg border shadow-xl {maxWidthClass}"
			transition:scale={{ duration: 200, start: 0.95 }}
		>
			{@render frame()}
		</div>
	</div>
{/if}

<style>
	.page-bg {
		background-repeat: repeat;
		background-attachment: local;
	}
	:global(.light) .page-bg {
		background-image: url('/life-ui/subtle-light.webp');
	}
	:global(.dark) .page-bg {
		background-image: url('/life-ui/subtle-dark.webp');
	}
</style>
