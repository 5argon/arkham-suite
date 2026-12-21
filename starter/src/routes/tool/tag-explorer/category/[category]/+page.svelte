<script lang="ts">
	import { FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import { compoundTags } from '@5argon/arkham-tags';
	import * as m from '$lib/paraglide/messages.js';
	import { categories } from '$lib/tag-explorer';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagList from '../../TagList.svelte';
	import TagText from '../../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const texts = $derived(data.texts);
	const text = $derived(texts.categories[data.id]);
	const compounds = $derived(compoundTags.filter((c) => c.category === data.id).map((c) => c.type));
	const { prefixes, alone } = $derived(categories.find(({ id }) => id === data.id)!);
</script>

<PlaceHeading
	icon={FaIconType.TagCategory}
	kind={m.tool_tag_explorer_category()}
	name={text.name}
/>
<div class="mb-6 space-y-3">
	<TagText markdown={text.short} />
	{#if text.long}<TagText markdown={text.long} />{/if}
</div>

{#if compounds.length > 0}
	<section class="mb-8">
		<SectionSeparator title={m.tool_tag_explorer_compound_tags()} />
		<TagList names={compounds} shared="c-" {texts} />
	</section>
{/if}

<section class="mb-8">
	<SectionSeparator title={m.tool_tag_explorer_base_tags_by_prefix()} />
	<TagList names={[...prefixes.map((prefix) => `${prefix}-`), ...alone]} {texts} />
</section>
