<!--
@component
A set of buttons side by side. Wide screens wrap them in a row. Phones lay
them out two per row at equal width with smaller text, and a lone last
button sits in the middle, at least half width.

Each direct child is one cell, so a checkbox can sit among the buttons. To
make small buttons (such as icon-only ones) share a cell, wrap them in one
element that spreads them out, such as `<span class="flex gap-2 max-sm:[&>*]:flex-1">`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Prop {
		children: Snippet;
		/**
		 * Where the row sits on wide screens. Phones always fill the width.
		 */
		align?: 'center' | 'start';
	}
	const { children, align = 'center' }: Prop = $props();
</script>

<div class="button-group" class:start={align === 'start'}>
	{@render children()}
</div>

<style>
	.button-group {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}

	.button-group.start {
		justify-content: flex-start;
	}

	@media (width < 40rem) {
		.button-group {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			width: 100%;
			font-size: var(--text-sm);
			line-height: var(--text-sm--line-height);
		}

		.button-group > :global(*) {
			width: 100%;
			min-width: 0;
			justify-content: center;
		}

		.button-group > :global(:is(a, button)) {
			padding-inline: 0.5rem;
		}

		/* At least as wide as the others, wider if its label needs it. */
		.button-group > :global(:last-child:nth-child(odd)) {
			grid-column: span 2;
			justify-self: center;
			width: auto;
			min-width: calc(50% - 0.25rem);
		}
	}
</style>
