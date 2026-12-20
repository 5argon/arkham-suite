<!--
@component
Every category with its compound tags and the prefixes of its base tags, or the tags found by a word.
-->
<script lang="ts">
	import { FaIcon, FaIconType, TextInput } from '@5argon/arkham-life-ui';
	import { compoundTags } from '@5argon/arkham-tags';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { refineHere } from '$lib/navigation/go-sideways';
	import * as m from '$lib/paraglide/messages.js';
	import { categories, categoryHref, countOf, withParams } from '$lib/tag-explorer';
	import type { TagTexts } from '$lib/tag-text';
	import TagChip from './TagChip.svelte';
	import TagList from './TagList.svelte';
	import TagText from './TagText.svelte';

	const { texts }: { texts: TagTexts } = $props();

	const word = $derived(page.url.searchParams.get('find') ?? '');
	const found = $derived(word.trim() ? texts.search(word).filter(countOf) : []);
</script>

<div class="mb-6">
	<TextInput
		label={m.tool_tag_explorer_find_label()}
		oninput={(value) => refineHere(withParams(page.url, { find: value || null }))}
		placeholder={m.tool_tag_explorer_find_placeholder()}
		value={word}
	/>
</div>

{#if word.trim()}
	{#if found.length > 0}
		<TagList names={found} {texts} />
	{:else}
		<p class="text-primary-700 dark:text-primary-300 italic">
			{m.tool_tag_explorer_no_tags_match({ query: word })}
		</p>
	{/if}
{:else}
	<div class="grid gap-4 lg:grid-cols-2">
		{#each categories as { id, prefixes, alone } (id)}
			{@const text = texts.categories[id]}
			{@const compounds = compoundTags.filter((c) => c.topic === id)}
			<section
				class="border-primary-300 dark:border-primary-700 bg-primary-50/60 dark:bg-primary-900/40 rounded-md border p-3"
			>
				<h2 class="text-secondary-900 dark:text-secondary-100 text-lg font-semibold">
					<a
						class="hover:underline"
						data-sveltekit-noscroll
						href={resolve(categoryHref(id) as '/')}
					>
						<FaIcon duotone icon={FaIconType.TagCategory} />
						{text.name}</a
					>
					<span class="text-primary-700 dark:text-primary-300 text-sm font-normal"
						>{m.tool_tag_explorer_category()}</span
					>
				</h2>
				<TagText markdown={text.short} />
				{#if compounds.length > 0}
					<h3 class="text-secondary-700 dark:text-secondary-300 mt-3 mb-1.5 text-sm">
						{m.tool_tag_explorer_compound_tags()}
					</h3>
					<div class="flex flex-wrap gap-1.5">
						{#each compounds as { type } (type)}<TagChip name={type} />{/each}
					</div>
				{/if}
				<h3 class="text-secondary-700 dark:text-secondary-300 mt-3 mb-1.5 text-sm">
					{m.tool_tag_explorer_base_tags_by_prefix()}
				</h3>
				<div class="flex flex-wrap gap-1.5">
					{#each prefixes as prefix (prefix)}<TagChip name="{prefix}-" />{/each}
					{#each alone as type (type)}<TagChip name={type} />{/each}
				</div>
			</section>
		{/each}
	</div>
{/if}
