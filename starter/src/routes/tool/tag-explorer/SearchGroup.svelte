<!--
@component
One group of a search: whether a card has all, any or none of its tags, the tags with their details, and
where to add another.
-->
<script lang="ts">
	import {
		Button,
		Dropdown,
		FaIconType,
		type OptionOrGroup,
		RadioButtons,
		TextInput
	} from '@5argon/arkham-life-ui';
	import { isTagType } from '@5argon/arkham-tags';
	import { SvelteSet } from 'svelte/reactivity';
	import * as m from '$lib/paraglide/messages.js';
	import {
		type DetailComparison,
		detailPills,
		queryOf,
		type TagGroup,
		type WantedDetail,
		wantedKinds,
		type WantedTag
	} from '$lib/tag-conditions';
	import { countOf } from '$lib/tag-explorer';
	import { searchCards } from '$lib/tag-search';
	import { type AskableDetail, askableDetails } from '$lib/tag-study';
	import type { TagTexts } from '$lib/tag-text';
	import TagChip from './TagChip.svelte';
	import TagList from './TagList.svelte';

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

	/** The tags whose details are open to change, by their place in the group. */
	const opened = new SvelteSet<number>();

	/** With its details, the cards that it finds alone. */
	function countOfWanted(tag: WantedTag): number {
		if (tag.details.length === 0) return countOf(tag.id);
		const alone = searchCards(queryOf({ fits: 'every', groups: [{ wanted: 'all', tags: [tag] }] }));
		return 'cards' in alone ? alone.cards.length : 0;
	}

	const detailsOfTag = ({ id }: WantedTag): AskableDetail[] =>
		isTagType(id) ? askableDetails(id) : [];

	function add(id: string) {
		word = '';
		onChange({ ...group, tags: [...group.tags, { id, details: [] }] });
	}

	function remove(at: number) {
		opened.clear();
		onChange({ ...group, tags: group.tags.filter((_, i) => i !== at) });
	}

	function changeDetail(at: number, name: string, wanted: WantedDetail | null) {
		const tags = group.tags.map((tag, i) =>
			i === at
				? {
						...tag,
						details: [...tag.details.filter((d) => d.name !== name), ...(wanted ? [wanted] : [])]
					}
				: tag
		);
		onChange({ ...group, tags });
	}

	/** A detail's choice as one option of its dropdown: how it's compared, and the value after a space. */
	const ANY = '';
	const optionOf = (comparison: DetailComparison, value: string) => `${comparison} ${value}`;

	function chosen(tag: WantedTag, name: string): string {
		const wanted = tag.details.find((d) => d.name === name);
		return wanted ? optionOf(wanted.comparison, wanted.value) : ANY;
	}

	function choose(at: number, name: string, option: string) {
		const [comparison, value] = option.split(/ (.*)/s);
		changeDetail(
			at,
			name,
			option === ANY ? null : { name, comparison: comparison as DetailComparison, value }
		);
	}

	function optionsOf({ kind, values }: AskableDetail): OptionOrGroup[] {
		const any = { value: ANY, label: m.tool_tag_explorer_detail_any() };
		if (kind === 'yes') {
			return [
				any,
				{ value: optionOf('=', 'true'), label: m.tool_tag_explorer_detail_yes() },
				{ value: optionOf('!', 'true'), label: m.tool_tag_explorer_detail_no() }
			];
		}
		const list = (
			comparison: DetailComparison,
			label: (words: { value: string }) => string,
			of: string[]
		) => of.map((value) => ({ value: optionOf(comparison, value), label: label({ value }) }));
		const numbers = values.filter((value) => /^\d+$/.test(value));
		return [
			any,
			{
				groupLabel: m.tool_tag_explorer_detail_is(),
				options: list('=', ({ value }) => value, values)
			},
			...(kind === 'number' && numbers.length > 1
				? [
						{
							groupLabel: m.tool_tag_explorer_detail_compared(),
							options: [
								...list('>=', m.tool_tag_explorer_detail_at_least, numbers),
								...list('<=', m.tool_tag_explorer_detail_at_most, numbers)
							]
						}
					]
				: []),
			{
				groupLabel: m.tool_tag_explorer_detail_is_not(),
				options: list('!', m.tool_tag_explorer_detail_not, values)
			}
		];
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
				{@const details = detailsOfTag(tag)}
				<li>
					<div class="flex flex-wrap items-center gap-2">
						<TagChip args={detailPills(tag)} count={countOfWanted(tag)} name={tag.id} />
						{#if details.length > 0}
							<Button
								icon={FaIconType.GroupingSorting}
								label={m.tool_tag_explorer_details()}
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
					{#if opened.has(i) && details.length > 0}
						<div
							class="border-primary-300 dark:border-primary-700 mt-2 ml-3 grid grid-cols-2 gap-x-3 gap-y-2 border-l-2 pl-3 sm:grid-cols-3 lg:grid-cols-4"
						>
							{#each details as detail (detail.name)}
								<Dropdown
									label={detail.name}
									onchange={(option) => choose(i, detail.name, option)}
									options={optionsOf(detail)}
									value={chosen(tag, detail.name)}
								/>
							{/each}
						</div>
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
