<!-- @component An image that gives way to `fallback` (or nothing) when it fails to load. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		src: string;
		alt?: string;
		class?: string;
		fallback?: Snippet;
	}
	let { src, alt = '', class: klass = '', fallback }: Props = $props();

	let failed = $state(false);
</script>

{#if !failed}
	<img {src} {alt} class={klass} onerror={() => (failed = true)} />
{:else}
	{@render fallback?.()}
{/if}
