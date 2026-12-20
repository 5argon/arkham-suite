<script lang="ts">
	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();
</script>

<svelte:head>
	<!-- Not public yet: only reached by its URL. -->
	<meta content="noindex" name="robots" />
</svelte:head>

{@render children()}
