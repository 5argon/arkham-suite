<!-- @component A red box for something that went wrong. `class` adds its margins. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	let { class: klass = '', children }: { class?: string; children: Snippet } = $props();
</script>

<div
	role="alert"
	class="rounded border border-red-400 bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-300 {klass}"
>
	{@render children()}
</div>
