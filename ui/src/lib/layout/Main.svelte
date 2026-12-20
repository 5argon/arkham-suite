<!--
@component
The padding around a page's content. On a phone the page goes almost edge to edge, and text moves in by
`--page-text-inset`, which boxes with their own padding reset.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	interface Prop {
		children: Snippet;
	}
	const { children }: Prop = $props();
</script>

<main
	class="flex-grow px-1 pt-2 pb-6 [--page-text-inset:0.75rem] sm:px-6 sm:pt-6 sm:[--page-text-inset:0px] md:px-8 lg:px-12 xl:px-16"
>
	{@render children()}
</main>
