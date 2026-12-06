<!--
@component
Show help when hovering on any Snippet. The help is drawn in the floating layer at the end of the
page, so a modal or a scrolling box can't cut it off; it goes below when there is no room above.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fade } from 'svelte/transition';
	import { autoUpdate, computePosition, flip, offset, shift } from '@floating-ui/dom';
	import { floatingLayer } from '../utility/floating-layer.js';

	interface Prop {
		help: string;
		children: Snippet;
		passThrough?: boolean;
		/** `top`: centered above. `top-right` (the default): starting above and going right. */
		direction?: 'top' | 'top-right';
	}
	const { help, children, direction, passThrough }: Prop = $props();

	let anchor = $state<HTMLElement | null>(null);
	let bubble = $state<HTMLElement | null>(null);
	let shown = $state(false);
	/** Where the help goes; null until it is placed, so it never shows at the corner first. */
	let at = $state<{ x: number; y: number } | null>(null);

	/** Into the floating layer: a `position: fixed` node must have no containing block but the
	 *  viewport, and an ancestor with a transform, a filter or overflow would be one. */
	function portal(node: HTMLElement) {
		floatingLayer().appendChild(node);
		return {
			destroy() {
				node.remove();
			}
		};
	}

	function show() {
		at = null;
		shown = true;
	}
	function hide() {
		shown = false;
	}

	$effect(() => {
		if (!shown || !anchor || !bubble) return;
		const from = anchor;
		const node = bubble;
		return autoUpdate(from, node, async () => {
			const placed = await computePosition(from, node, {
				strategy: 'fixed',
				placement: direction === 'top' ? 'top' : 'top-start',
				middleware: [offset(4), flip(), shift({ padding: 8 })]
			});
			at = { x: placed.x, y: placed.y };
		});
	});
</script>

{#if passThrough}
	{@render children()}
{:else}
	<span bind:this={anchor} role="presentation" onpointerenter={show} onpointerleave={hide}>
		{@render children()}
	</span>
	{#if shown}
		<span
			bind:this={bubble}
			use:portal
			role="tooltip"
			class="pointer-events-none fixed z-50 w-max max-w-xs rounded bg-black/70 p-2 text-xs text-white backdrop-blur"
			style:left="{at?.x ?? 0}px"
			style:top="{at?.y ?? 0}px"
			style:visibility={at ? 'visible' : 'hidden'}
			transition:fade={{ duration: 150 }}
		>
			{help}
		</span>
	{/if}
{/if}
