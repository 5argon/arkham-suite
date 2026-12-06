<!-- @component A section's previews, above its controls: two to a row from small screens up, each at most 24rem wide. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div class="mb-3 grid max-w-3xl grid-cols-1 items-start gap-3 sm:grid-cols-2">
	{@render children()}
</div>
