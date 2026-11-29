<!-- @component A small spinning ring for work in progress. -->
<script lang="ts">
	let { size = 'md' }: { size?: 'sm' | 'md' } = $props();
</script>

<span
	class="border-primary-300 dark:border-primary-600 animate-spin rounded-full border-2 border-t-transparent {size ===
	'sm'
		? 'h-3 w-3'
		: 'h-4 w-4'}"
></span>
