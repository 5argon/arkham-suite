<!-- @component A card or portrait thumbnail with the numbers about it: the thumbnail on the left with the numbers filling the rest, or the thumbnail centred above. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		position = 'beside',
		thumb,
		children
	}: {
		position?: 'beside' | 'above';
		/** One or more `CardThumb`s, or a `CardScan`. */
		thumb: Snippet;
		children: Snippet;
	} = $props();
</script>

{#if position === 'beside'}
	<div class="flex items-center gap-4">
		<div class="flex shrink-0 gap-2">{@render thumb()}</div>
		<div class="min-w-0 flex-1">{@render children()}</div>
	</div>
{:else}
	<div class="space-y-3">
		<div class="flex justify-center gap-2">{@render thumb()}</div>
		{@render children()}
	</div>
{/if}
