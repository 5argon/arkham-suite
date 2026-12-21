<!--
@component
One group of a search: whether a card has all, any or none of its tags, the tags with their parameters, and
where to add another.
-->
<script lang="ts">
	import { Button, FaIconType, RadioButtons, TextInput } from '@5argon/arkham-life-ui';
	import { isBaseTagType } from '@5argon/arkham-tags';
	import { SvelteSet } from 'svelte/reactivity';
	import * as m from '$lib/paraglide/messages.js';
	import {
		parameterPills,
		queryOf,
		type TagGroup,
		wantedKinds,
		type WantedParameter,
		type WantedTag
	} from '$lib/tag-conditions';
	import { countOf } from '$lib/tag-explorer';
	import { searchCards } from '$lib/tag-search';
	import { parametersOf } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import TagChip from './TagChip.svelte';
	import TagList from './TagList.svelte';
	import WantedParameters from './WantedParameters.svelte';

	interface Prop {
		group: TagGroup;
		texts: TagTexts;
		onChange: (group: TagGroup) => void;
		/** Left out for the only group, which always stays. */
		onRemove?: () => void;
	}
	const { group, texts, onChange, onRemove }: Prop = $props();

	const MOST_SUGGESTIONS = 12;

	const wantedLabels = {
		all: m.tool_tag_explorer_wants_all(),
		any: m.tool_tag_explorer_wants_any(),
		none: m.tool_tag_explorer_wants_none()
	};

	let word = $state('');
	const suggested = $derived(
		word.trim() ? texts.search(word).filter(countOf).slice(0, MOST_SUGGESTIONS) : []
	);

	/** The tags whose parameters are open to change, by their place in the group. */
	const opened = new SvelteSet<number>();

	/** With its parameters, the cards that it finds alone. */
	function countOfWanted(tag: WantedTag): number {
		if (tag.parameters.length === 0) return countOf(tag.id);
		const alone = searchCards(queryOf({ fits: 'every', groups: [{ wanted: 'all', tags: [tag] }] }));
		return 'cards' in alone ? alone.cards.length : 0;
	}

	const hasParameters = ({ id }: WantedTag): boolean =>
		isBaseTagType(id) && parametersOf(id).length > 0;

	function add(id: string) {
		word = '';
		onChange({ ...group, tags: [...group.tags, { id, parameters: [] }] });
	}

	function remove(at: number) {
		opened.clear();
		onChange({ ...group, tags: group.tags.filter((_, i) => i !== at) });
	}

	function changeParameters(at: number, parameters: WantedParameter[]) {
		const tags = group.tags.map((tag, i) => (i === at ? { ...tag, parameters } : tag));
		onChange({ ...group, tags });
	}
</script>

<section
	class="border-primary-300 dark:border-primary-700 bg-primary-50/60 dark:bg-primary-900/40 rounded-md border p-3"
>
	<div class="mb-3 flex items-start justify-between gap-3">
		<RadioButtons
			choices={wantedKinds.map((value) => ({ value, label: wantedLabels[value] }))}
			label={m.tool_tag_explorer_wants()}
			onChange={(wanted) => onChange({ ...group, wanted })}
			selectedValue={group.wanted}
		/>
		{#if onRemove}
			<Button
				hideLabel
				icon={FaIconType.CloseModal}
				label={m.tool_tag_explorer_remove_group()}
				onClick={onRemove}
			/>
		{/if}
	</div>

	{#if group.tags.length > 0}
		<ul class="mb-4 space-y-2">
			{#each group.tags as tag, i (i)}
				<li>
					<div class="flex flex-wrap items-center gap-2">
						<TagChip args={parameterPills(tag)} count={countOfWanted(tag)} name={tag.id} />
						{#if hasParameters(tag)}
							<Button
								icon={FaIconType.GroupingSorting}
								label={m.tool_tag_explorer_parameters()}
								onClick={() => (opened.has(i) ? opened.delete(i) : opened.add(i))}
							/>
						{/if}
						<Button
							hideLabel
							icon={FaIconType.CloseModal}
							label={m.tool_tag_explorer_remove_tag({ name: tag.id })}
							onClick={() => remove(i)}
						/>
					</div>
					{#if opened.has(i) && isBaseTagType(tag.id)}
						<WantedParameters
							onChange={(parameters) => changeParameters(i, parameters)}
							{texts}
							type={tag.id}
							wanted={tag.parameters}
						/>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}

	<TextInput
		bind:value={word}
		label={m.tool_tag_explorer_add_tag()}
		placeholder={m.tool_tag_explorer_find_placeholder()}
	/>
	{#if suggested.length > 0}
		<div class="mt-1"><TagList names={suggested} onPick={add} {texts} /></div>
	{:else if word.trim()}
		<p class="text-primary-700 dark:text-primary-300 mt-1 text-sm italic">
			{m.tool_tag_explorer_no_tags_match({ query: word })}
		</p>
	{/if}
</section>
