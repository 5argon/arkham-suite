<!-- @component A small label pill: a difficulty, a player count, a deckbuilding option. `class` recolours it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		class: tone = 'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200',
		children
	}: {
		/** Background and text classes; the neutral pill by default. */
		class?: string;
		children: Snippet;
	} = $props();
</script>

<span class="{tone} rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap">
	{@render children()}
</span>
