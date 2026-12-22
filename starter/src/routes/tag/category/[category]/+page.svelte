<script lang="ts">
	import { Button, FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import { compoundTags } from '@5argon/arkham-tags';
	import { snapshot } from '$app/navigation';
	import * as m from '$lib/paraglide/messages.js';
	import { categories, tagsOfPrefix } from '$lib/tag-explorer';
	import PlaceHeading from '../../PlaceHeading.svelte';
	import TagList from '../../TagList.svelte';
	import TagText from '../../TagText.svelte';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

	const texts = $derived(data.texts);
	const text = $derived(texts.categories[data.id]);
	const compounds = $derived(compoundTags.filter((c) => c.category === data.id).map((c) => c.type));
	const { prefixes, alone } = $derived(categories.find(({ id }) => id === data.id)!);

	/** Every base tag of the category in place of its prefixes. */
	let expanded = $state(false);
	snapshot({
		id: 'tag-explorer-category',
		capture: () => expanded,
		restore: (value) => {
			expanded = value;
		}
	});
</script>

<PlaceHeading icon={FaIconType.TagCategory} kind={m.tag_explorer_category()} name={text.name} />
<div class="mb-6 space-y-3">
	<TagText markdown={text.short} />
	{#if text.long}<TagText markdown={text.long} />{/if}
</div>

{#if compounds.length > 0}
	<section class="mb-8">
		<SectionSeparator title={m.tag_explorer_compound_tags()} />
		<TagList names={compounds} shared="c-" {texts} />
	</section>
{/if}

{#if prefixes.length > 0 || alone.length > 0}
	<section class="mb-8">
		<SectionSeparator
			title={expanded ? m.tag_explorer_base_tags() : m.tag_explorer_base_tags_by_prefix()}
		/>
		<div class="my-2">
			<Button
				icon={expanded ? FaIconType.Collapse : FaIconType.Expand}
				label={expanded ? m.tag_explorer_group_by_prefix() : m.tag_explorer_expand_prefixes()}
				onClick={() => (expanded = !expanded)}
			/>
		</div>
		<TagList
			names={expanded
				? [...prefixes.flatMap(tagsOfPrefix), ...alone]
				: [...prefixes.map((prefix) => `${prefix}-`), ...alone]}
			{texts}
		/>
	</section>
{/if}
