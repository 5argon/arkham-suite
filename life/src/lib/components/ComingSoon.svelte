<!--
@component
A feature this build doesn't have yet, shown as a teaser: what it wraps is greyed out and can't be
used, and hovering or tapping it says it's coming soon. With `when` false it renders what it wraps
as it is.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { HoverTooltip } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		/** Tease it (greyed out). False shows it working. */
		when: boolean;
		/** Takes the full width, like a tile or a full-width button. */
		block?: boolean;
		children: Snippet;
	}
	let { when, block = false, children }: Props = $props();

	let element = $state<HTMLElement | null>(null);
	let visible = $state(false);
	let hideTimer: ReturnType<typeof setTimeout> | undefined;

	/** A tap shows the note for a moment; there is no pointer leaving to hide it. */
	function tap(e: PointerEvent) {
		if (e.pointerType === 'mouse') return;
		visible = true;
		clearTimeout(hideTimer);
		hideTimer = setTimeout(() => (visible = false), 1800);
	}
</script>

{#if when}
	<!-- Not a control itself: what it wraps is inert, and the note is for anyone pointing at it. -->
	<span
		bind:this={element}
		class={[block ? 'block' : 'inline-block', 'cursor-not-allowed']}
		role="note"
		onpointerenter={(e) => {
			if (e.pointerType === 'mouse') visible = true;
		}}
		onpointerleave={(e) => {
			if (e.pointerType === 'mouse') visible = false;
		}}
		onpointerdown={tap}
	>
		<span
			inert
			class={[block ? 'block' : 'inline-block', 'pointer-events-none opacity-40 grayscale']}
			>{@render children()}</span
		>
		<span class="sr-only">{m.common_coming_soon()}</span>
	</span>
	<HoverTooltip {visible} referenceElement={element}>
		<span class="px-2 py-1 text-sm whitespace-nowrap text-neutral-900 dark:text-neutral-100"
			>{m.common_coming_soon()}</span
		>
	</HoverTooltip>
{:else}
	{@render children()}
{/if}
