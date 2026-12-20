<script lang="ts">
	import {
		CardLinkArea,
		MarginFull,
		PageLead,
		SectionSeparator,
		TextButton
	} from '@5argon/arkham-life-ui';
	import { compoundTags, plainText, tagTopics, type TopicId } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, topicHref } from '$lib/tag-browser';
	import { studyGroups } from '$lib/tag-study';
	import { tagCardText } from '$lib/tag-text';
	import TagList from '../../TagList.svelte';
	import TagTableView from '../../TagTableView.svelte';
	import TagText from '../../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const texts = $derived(data.texts);
	const text = $derived(texts.topics[data.topic]);
	const compounds = $derived(compoundTags.filter((c) => c.topic === data.topic).map((c) => c.type));
	const groups = $derived(studyGroups(data.topic));

	const topicIds = Object.keys(tagTopics) as TopicId[];
	const next = $derived(topicIds[topicIds.indexOf(data.topic) + 1] as TopicId | undefined);
</script>

<svelte:head>
	<title>{m.tool_tag_browser_page_title()} | {text.name}</title>
</svelte:head>

<PageLead title={text.name} description={plainText(text.short)} />

<CardLinkArea resolveCard={cardByCode} resolveText={tagCardText}>
	<MarginFull>
		{#if text.long}
			<div class="mb-4"><TagText markdown={text.long} /></div>
		{/if}

		{#if compounds.length > 0}
			<section class="mb-8">
				<SectionSeparator id="compounds" title={m.tool_tag_browser_compound_tags()} />
				<TagList ids={compounds} prefix="c-" {texts} />
			</section>
		{/if}

		{#each groups as group (group.id)}
			{@const about = text.groups[group.id]}
			<section class="mb-8">
				<SectionSeparator id={group.id} title={group.id} />
				{#if about?.short}
					<div class="mb-2"><TagText markdown={about.short} /></div>
				{/if}
				{#if group.single.length > 0}
					<TagList ids={group.single} prefix="{group.id}-" {texts} />
				{/if}
				{#each group.tables as table (table.columns[0])}
					<div class="mt-4"><TagTableView {table} {texts} /></div>
				{/each}
				{#each group.families as family (family.prefix)}
					{@const aboutFamily = texts.of(`${family.prefix}*`)}
					<div class="mt-4">
						<SectionSeparator title={family.prefix} inner />
						{#if aboutFamily}<TagText markdown={aboutFamily.short} />{/if}
						<TagList ids={family.tags} prefix={family.prefix} {texts} />
					</div>
				{/each}
			</section>
		{/each}

		{#if next}
			<TextButton
				label={m.tool_tag_browser_next_topic({ name: texts.topics[next].name })}
				onClick={topicHref(next)}
			/>
		{/if}
	</MarginFull>
</CardLinkArea>
