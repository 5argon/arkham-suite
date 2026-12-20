<script lang="ts">
	import { FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { studyPrefix } from '$lib/tag-study';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagList from '../../TagList.svelte';
	import TagTableView from '../../TagTableView.svelte';
	import TagText from '../../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const texts = $derived(data.texts);
	const name = $derived(`${data.prefix}-`);
	const text = $derived(texts.of(name));
	const layout = $derived(studyPrefix(data.prefix));
</script>

<PlaceHeading icon={FaIconType.TagPrefix} kind={m.tool_tag_explorer_prefix()} {name} />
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
	{#each layout.tables as table (table.columns[0])}
		<div class="mt-4"><TagTableView {table} {texts} /></div>
	{/each}
	{#each layout.families as family (family.prefix)}
		{@const about = texts.of(`${family.prefix}*`)}
		<div class="mt-4">
			<SectionSeparator inner title={family.prefix} />
			{#if about}<TagText markdown={about.short} />{/if}
			<TagList names={family.tags} shared={family.prefix} {texts} />
		</div>
	{/each}
</section>
