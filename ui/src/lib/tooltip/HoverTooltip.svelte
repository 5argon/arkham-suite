<!--
@component
A generic tooltip that displays custom content inside a rounded frame with transitions.
-->
<script lang="ts">
	import clsx from 'clsx';
	import { onMount, type Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { computePosition, flip, shift, offset, autoUpdate } from '@floating-ui/dom';
	import { floatingLayer } from './floating-layer.js';

	interface Prop {
		visible?: boolean;
		referenceElement?: HTMLElement | null;
		/**
		 * It can be pressed, for one that stays open until closed rather than following a pointer.
		 */
		interactive?: boolean;
		children?: Snippet;
	}

	const { visible = false, referenceElement, interactive = false, children }: Prop = $props();

	let floatingElement: HTMLDivElement | null = $state(null);
	let x = $state(0);
	let y = $state(0);

	/**
	 * What it pointed at, once that is gone from the page. The pointer never leaves something that is
	 * gone, so nobody else would close it.
	 */
	let goneReference = $state<HTMLElement | null>(null);
	const isShowing = $derived(visible && !!referenceElement && referenceElement !== goneReference);

	onMount(() => void floatingLayer());

	/**
	 * Move the floating node out to the document root, so it has NO containing-block ancestor: a
	 * `position: fixed` tooltip must resolve against the viewport, but any ancestor with
	 * a `transform`/`filter`/`backdrop-filter`/`contain` or a `container-type` (Tailwind
	 * `@container`) silently becomes its containing block and the tooltip mis-anchors.
	 */
	function portal(node: HTMLElement) {
		floatingLayer().appendChild(node);
		return {
			destroy() {
				node.remove();
			}
		};
	}

	$effect(() => {
		if (!isShowing || !referenceElement || !floatingElement) {
			return;
		}

		const cleanup = autoUpdate(referenceElement, floatingElement, async () => {
			if (!referenceElement || !floatingElement) return;
			if (!referenceElement.isConnected) {
				goneReference = referenceElement;
				return;
			}

			const { x: newX, y: newY } = await computePosition(referenceElement, floatingElement, {
				strategy: 'fixed',
				placement: 'top',
				middleware: [offset(8), flip(), shift({ padding: 8 })]
			});

			x = newX;
			y = newY;
		});

		return cleanup;
	});
</script>

{#if isShowing}
	<div
		bind:this={floatingElement}
		use:portal
		class={clsx(
			'fixed z-50',
			!interactive && 'pointer-events-none',
			'rounded-lg border border-neutral-400 bg-white/70 px-2 shadow-xl backdrop-blur-sm dark:border-neutral-600 dark:bg-black/70'
		)}
		style="left: {x}px; top: {y}px;"
		in:fly={{ y: 10, duration: 150 }}
		out:fly={{ y: 10, duration: 100 }}
	>
		{@render children?.()}
	</div>
{/if}
