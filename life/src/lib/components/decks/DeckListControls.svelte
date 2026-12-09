<!--
@component
The bar above a list of decks: search, sort, the table or tiles layout when the list offers it, and
the filters with their modal. The parent keeps the state, in the URL or in memory.
-->
<script lang="ts">
	import { Button, FaIconType, RadioButtons, TextInput } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { FilterState } from '$lib/components/archive/list-filters.svelte';
	import type { DeckFilterOptions, DeckSort } from '$lib/database/deck-list';
	import DeckFilterModal, { type DeckFacet } from './DeckFilterModal.svelte';

	interface Props {
		/** The search box, as typed. */
		name: string;
		onName: (value: string) => void;
		onClearName: () => void;
		sort: DeckSort;
		onSort: (sort: DeckSort) => void;
		filters: FilterState<DeckFacet>;
		options: DeckFilterOptions;
		/** Table or tiles; no layout choice without `onLayout`. */
		layout?: 'table' | 'tiles';
		onLayout?: (layout: 'table' | 'tiles') => void;
	}
	let {
		name,
		onName,
		onClearName,
		sort,
		onSort,
		filters,
		options,
		layout = 'table',
		onLayout
	}: Props = $props();

	const sortOptions = [
		{ value: 'date', label: m.decks_page_sort_date() },
		{ value: 'investigator', label: m.decks_page_sort_investigator() },
		{ value: 'xp', label: m.decks_page_sort_xp() },
		{ value: 'upgrades', label: m.decks_page_sort_upgrades() },
		{ value: 'name', label: m.decks_page_sort_name() }
	];
</script>

<div class="mb-4 flex flex-wrap items-end gap-4">
	<div class="flex items-end gap-2">
		<TextInput
			label={m.common_search_label()}
			value={name}
			oninput={onName}
			placeholder={m.decks_page_search_placeholder()}
		/>
		{#if name}
			<div class="mb-2">
				<Button label={m.common_clear()} icon={FaIconType.Clear} hideLabel onClick={onClearName} />
			</div>
		{/if}
	</div>
	<div class="mb-2">
		<RadioButtons
			label={m.common_sort_label()}
			selectedValue={sort}
			onChange={(v) => onSort(v as DeckSort)}
			choices={sortOptions}
		/>
	</div>
	{#if onLayout}
		<div class="mb-2">
			<RadioButtons
				label={m.common_layout()}
				selectedValue={layout}
				onChange={(v) => onLayout(v === 'tiles' ? 'tiles' : 'table')}
				choices={[
					{
						value: 'table',
						label: m.common_layout_table(),
						icon: FaIconType.CardViewModeList
					},
					{
						value: 'tiles',
						label: m.common_layout_tiles(),
						icon: FaIconType.CardViewModeIcons
					}
				]}
			/>
		</div>
	{/if}
	<div class="mb-2 flex items-end gap-2">
		<Button label={m.common_filter_button()} onClick={filters.show} />
		{#if filters.activeCount > 0}
			<span class="text-secondary-600 dark:text-secondary-400 text-sm font-semibold">
				{m.common_filter_active_count({ count: filters.activeCount })}
			</span>
			<Button label={m.common_clear()} icon={FaIconType.Clear} hideLabel onClick={filters.clear} />
		{/if}
	</div>
</div>

<DeckFilterModal
	isOpen={filters.open}
	{options}
	drafts={filters.drafts}
	onToggle={filters.toggle}
	onSet={filters.set}
	onClear={filters.clear}
	onApply={filters.apply}
	onClose={filters.close}
/>
