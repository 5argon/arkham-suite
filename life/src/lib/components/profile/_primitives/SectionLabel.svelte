<!-- @component A small heading (`heading`) or muted caption (`label`) over a widget's sub-block. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		variant = 'label',
		align = 'left',
		sub,
		children
	}: {
		variant?: 'heading' | 'label';
		align?: 'left' | 'center';
		/** A muted figure after the text, e.g. "3 of 12". */
		sub?: string;
		children: Snippet;
	} = $props();

	const cls = $derived(
		[
			variant === 'heading'
				? 'text-primary-600 dark:text-primary-300 mb-2 text-sm font-semibold'
				: 'text-primary-500 mb-1 text-xs font-medium',
			align === 'center' ? 'text-center' : ''
		]
			.filter(Boolean)
			.join(' ')
	);
</script>

<p class={cls}>
	{@render children()}{#if sub}<span class="text-primary-400 ml-1.5 text-xs font-normal">{sub}</span
		>{/if}
</p>
