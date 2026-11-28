<!-- @component Cards one per line with a trailing figure each, or a note when there are none. -->
<script lang="ts" generics="T extends { code: string }">
	import type { Snippet } from 'svelte';
	import { CardLineList, WidgetEmpty } from '$lib/components/profile/_primitives';

	let {
		items,
		empty,
		figure
	}: {
		items: T[];
		empty: string;
		/** The trailing figure of a row. */
		figure: Snippet<[T]>;
	} = $props();
</script>

{#if items.length}
	<CardLineList {items} align="right" key={(item) => item.code}>
		{#snippet trailing(item)}
			<span class="text-primary-600 dark:text-primary-300 font-semibold"
				>{@render figure(item)}</span
			>
		{/snippet}
	</CardLineList>
{:else}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
