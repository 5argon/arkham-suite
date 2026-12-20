<script lang="ts">
	import { cardTagIcons, SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { countsInWords, countsOfName } from '$lib/tag-explorer';
	import { studyPrefix } from '$lib/tag-study';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import PrefixName from '../../PrefixName.svelte';
	import TagList from '../../TagList.svelte';
	import TagText from '../../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const texts = $derived(data.texts);
	const name = $derived(`${data.prefix}-`);
	const text = $derived(texts.of(name));
	const layout = $derived(studyPrefix(data.prefix));
</script>

<PlaceHeading
	icon={cardTagIcons.prefix}
	kind={`${m.tool_tag_explorer_prefix()} · ${countsInWords(countsOfName(name))}`}
	{name}
/>
{#if text}
	<div class="mb-6 space-y-3">
		<TagText markdown={text.short} />
		{#if text.long}<TagText markdown={text.long} />{/if}
	</div>
{/if}

<section>
	<SectionSeparator title={m.tool_tag_explorer_base_tags()} />
	{#if layout.single.length > 0}
		<TagList names={layout.single} shared={name} {texts} />
	{/if}
	{#each layout.longerPrefixes as { prefix, tags } (prefix)}
		{@const about = texts.of(`${prefix}*`)}
		<div class="mt-4">
			<SectionSeparator inner><PrefixName name={prefix} {tags} /></SectionSeparator>
			{#if about}<TagText markdown={about.short} />{/if}
			<TagList names={tags} shared={prefix} {texts} />
		</div>
	{/each}
</section>
