<script lang="ts">
	import { findGuidePage } from '$lib/docs/guide-tree';
	import * as m from '$lib/paraglide/messages.js';

	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The load function has checked that the page exists.
	const guide = $derived(findGuidePage(data.path)!);
</script>

<svelte:head>
	<title>{m.guides_page_title_of({ page: guide.title })}</title>
</svelte:head>

<article>
	<h1 class="text-secondary-900 dark:text-secondary-100 text-2xl font-bold sm:text-3xl">
		{guide.title}
	</h1>
	<guide.Body />
</article>
