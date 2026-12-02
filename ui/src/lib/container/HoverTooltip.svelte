<!--
@component
A generic tooltip that displays custom content inside a rounded frame with transitions.
-->
<script lang="ts">
	import clsx from 'clsx';
	import { onMount, type Snippet } from 'svelte';
	import { fly } from 'svelte/transition';
	import { computePosition, flip, shift, offset, autoUpdate } from '@floating-ui/dom';
	import { floatingLayer } from '../utility/floating-layer.js';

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

	// Made with the page, so the first tooltip is as quick as the rest.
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

	// Update position when reference or floating element changes
	$effect(() => {
		if (!visible || !referenceElement || !floatingElement) {
			return;
		}

		// Use autoUpdate to handle scroll/resize/etc.
		const cleanup = autoUpdate(referenceElement, floatingElement, async () => {
			if (!referenceElement || !floatingElement) return;

			const { x: newX, y: newY } = await computePosition(referenceElement, floatingElement, {
				// The floating node is `position: fixed`, so floating-ui must resolve against the
				// same containing block (see `portal`).
				strategy: 'fixed',
				placement: 'top',
				middleware: [
					offset(8), // 8px gap between element and tooltip
					flip(), // Flip to bottom if not enough space on top
					shift({ padding: 8 }) // Shift horizontally if near viewport edge
				]
			});

			x = newX;
			y = newY;
		});

		return cleanup;
	});
</script>

{#if visible && referenceElement}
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
