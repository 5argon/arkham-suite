<!--
@component
What a tag or compound means, at the top of its page: where it belongs, the short description, the long
one, and the ones it is compared with.
-->
<script lang="ts">
	import { CardLinkArea, SectionSeparator, TextButton } from '@5argon/arkham-life-ui';
	import { compoundOf, isCompoundTagType, placeOfTag, type TagType } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, topicHref } from '$lib/tag-browser';
	import { tagCardText, type TagTexts } from '$lib/tag-text';
	import TagList from './TagList.svelte';
	import TagText from './TagText.svelte';

	interface Prop {
		id: string;
		texts: TagTexts;
	}
	const { id, texts }: Prop = $props();

	const place = $derived(
		isCompoundTagType(id)
			? { topic: compoundOf(id).topic, at: 'compounds', name: m.tool_tag_browser_compound_tags() }
			: {
					topic: placeOfTag(id as TagType).topic,
					at: placeOfTag(id as TagType).group,
					name: placeOfTag(id as TagType).group
				}
	);
	const text = $derived(texts.of(id));
	const lookAlikes = $derived(texts.lookAlikes(id));
</script>

<CardLinkArea resolveCard={cardByCode} resolveText={tagCardText}>
	<p class="text-primary-600 dark:text-primary-400 mb-2 flex flex-wrap items-center gap-1 text-sm">
		<TextButton label={texts.topics[place.topic].name} onClick={topicHref(place.topic)} />
		<span>·</span>
		<TextButton label={place.name} onClick={topicHref(place.topic, place.at)} />
	</p>
	{#if text}
		<div class="mb-4 space-y-3">
			<TagText markdown={text.short} />
			{#if text.long}<TagText markdown={text.long} />{/if}
		</div>
	{/if}
	{#if lookAlikes.length > 0}
		<section class="mb-4">
			<SectionSeparator title={m.tool_tag_browser_compare()} inner />
			<TagList ids={lookAlikes} {texts} />
		</section>
	{/if}
</CardLinkArea>
