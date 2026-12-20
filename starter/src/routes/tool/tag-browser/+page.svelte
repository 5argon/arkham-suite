<script lang="ts">
	import {
		CardLinkArea,
		CardTagChip,
		HelpParagraph,
		MarginFull,
		MarginText,
		TextInput
	} from '@5argon/arkham-life-ui';
	import { compoundTags, tagTopics, type TopicId } from '@5argon/arkham-tags';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, compoundHref, countOf, topicHref, withParams } from '$lib/tag-browser';
	import { tagCardText } from '$lib/tag-text';
	import TagBrowserHeader from './TagBrowserHeader.svelte';
	import TagList from './TagList.svelte';
	import TagText from './TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const searchQuery = $derived(page.url.searchParams.get('q') ?? '');

	// The search refines this page, so it replaces its history entry.
	function search(value: string) {
		goto(withParams(page.url, { q: value || null }), { replace: true, reset: false });
	}

	const found = $derived(searchQuery.trim() ? data.texts.search(searchQuery).filter(countOf) : []);

	const topics = (Object.keys(tagTopics) as TopicId[]).map((id) => ({
		id,
		compounds: compoundTags.filter((c) => c.topic === id).map((c) => c.type),
		groups: Object.entries(tagTopics[id]).map(([group, tags]) => ({
			id: group,
			count: Object.keys(tags).filter(countOf).length
		}))
	}));
</script>

<TagBrowserHeader active="tags" />

<MarginText>
	<HelpParagraph>
		{m.tool_tag_browser_intro_tag()} <code>heal-damage-you</code>.
		{m.tool_tag_browser_intro_compound()} <code>c-</code>{m.tool_tag_browser_intro_names()}
	</HelpParagraph>
</MarginText>
<MarginFull>
	<div class="mb-6">
		<TextInput
			value={searchQuery}
			label={m.tool_tag_browser_search_label()}
			placeholder={m.tool_tag_browser_search_placeholder()}
			oninput={search}
		/>
	</div>

	{#if searchQuery.trim()}
		{#if found.length > 0}
			<CardLinkArea resolveCard={cardByCode} resolveText={tagCardText}>
				<TagList ids={found} texts={data.texts} />
			</CardLinkArea>
		{:else}
			<p class="text-primary-500 dark:text-primary-400 italic">
				{m.tool_tag_browser_no_tags_match({ query: searchQuery })}
			</p>
		{/if}
	{:else}
		<div class="grid gap-4 lg:grid-cols-2">
			{#each topics as topic (topic.id)}
				{@const text = data.texts.topics[topic.id]}
				<section
					class="border-primary-300 dark:border-primary-700 bg-primary-50/60 dark:bg-primary-900/40 rounded-md border p-3"
				>
					<h3 class="text-secondary-900 dark:text-secondary-100 text-lg font-semibold">
						<a class="hover:underline" href={resolve(topicHref(topic.id) as '/')}>{text.name}</a>
					</h3>
					{#if text.short}<div class="mb-2"><TagText markdown={text.short} /></div>{/if}
					{#if topic.compounds.length > 0}
						<div class="flex flex-wrap gap-1.5">
							{#each topic.compounds as c (c)}
								<CardTagChip count={countOf(c)} highlighted label={c} onClick={compoundHref(c)} />
							{/each}
						</div>
					{/if}
					<p class="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-sm">
						{#each topic.groups as group (group.id)}
							<span>
								<a
									class="text-primary-900 dark:text-primary-100 font-semibold hover:underline"
									href={resolve(topicHref(topic.id, group.id) as '/')}>{group.id}</a
								>
								<span class="text-primary-600 dark:text-primary-400 text-xs tabular-nums"
									>{group.count}</span
								>
							</span>
						{/each}
					</p>
				</section>
			{/each}
		</div>
	{/if}
</MarginFull>
