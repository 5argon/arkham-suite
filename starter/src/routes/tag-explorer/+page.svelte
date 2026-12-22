<script lang="ts">
	import { page } from '$app/state';
	import { tabOf } from '$lib/tag-explorer';
	import CardsTab from './CardsTab.svelte';
	import SearchTab from './SearchTab.svelte';
	import TagsTab from './TagsTab.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const tab = $derived(tabOf(page.url));
</script>

{#if tab === 'tags'}
	<TagsTab texts={data.texts} />
{:else if tab === 'cards'}
	<CardsTab />
{:else}
	<SearchTab texts={data.texts} />
{/if}
