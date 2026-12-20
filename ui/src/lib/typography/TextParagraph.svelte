<!--
@component
A standard text paragraph for normal content.
-->
<script module lang="ts">
	interface Props {
		children: import('svelte').Snippet;
	}
</script>

<script lang="ts">
	const { children }: Props = $props();
</script>

<p class="text-secondary-900 dark:text-secondary-100 my-4 px-(--page-text-inset) text-base">
	{@render children()}
</p>

<style>
	p :global(a) {
		text-decoration: underline;
	}

	p :global(a:hover) {
		cursor: pointer;
	}
</style>
