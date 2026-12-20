<!--
@component
A bordered container with primary color theme, flex wrap layout, and gap spacing.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Prop {
		children: Snippet;
		/**
		 * Content wider than the space given scrolls sideways inside the border,
		 * instead of pushing the page wider.
		 */
		scrollX?: boolean;
		/** Extra classes, such as ones that color its border. */
		class?: string;
	}

	const { children, scrollX = false, class: klass = '' }: Prop = $props();
</script>

<div
	class="border-primary-900/10 dark:border-primary-200/10 bg-primary-50/50 dark:bg-primary-950/10 rounded border p-2 [--page-text-inset:0px] lg:p-4 {klass}"
	class:min-w-0={scrollX}
	class:overflow-x-auto={scrollX}
>
	{@render children()}
</div>
