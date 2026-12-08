<script lang="ts">
	import { page } from '$app/state';
	import { BackButton, Button, FaIconType, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		standaloneListData,
		type StandaloneListParams,
		type StandaloneSort
	} from '$lib/database/standalone-list';
	import type { DraftFilter } from '$lib/database/repository';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ArchiveListView from '$lib/components/archive/ArchiveListView.svelte';
	import StandaloneArchiveListItem from '$lib/components/archive/StandaloneArchiveListItem.svelte';
	import StandaloneArchiveTable from '$lib/components/archive/StandaloneArchiveTable.svelte';
	import StandaloneFilterModal, {
		STANDALONE_FACETS,
		type StandaloneFacet
	} from '$lib/components/archive/StandaloneFilterModal.svelte';
	import { ListFilters } from '$lib/components/archive/list-filters.svelte';
	import { listParam, pageOf, PAGE_SIZE } from '$lib/components/archive/list-url';

	/** The list the URL asks for. */
	const params = $derived<StandaloneListParams>({
		page: pageOf(page.url),
		pageSize: PAGE_SIZE,
		name: page.url.searchParams.get('name') ?? '',
		sort: (page.url.searchParams.get('sort') ?? 'date') as StandaloneSort,
		sources: listParam(page.url, 'src'),
		difficulties: listParam(page.url, 'diff'),
		verdicts: listParam(page.url, 'verdict'),
		draftModes: listParam(page.url, 'draft') as DraftFilter[]
	});

	const sortOptions = [
		{ value: 'date', label: m.archive_sort_date() },
		{ value: 'name', label: m.archive_sort_name() },
		{ value: 'difficulty', label: m.archive_sort_difficulty() }
	];

	const filters = new ListFilters<StandaloneFacet>('/archive/standalone', STANDALONE_FACETS);
</script>

<svelte:head>
	<title>{m.archive_standalone_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.archive_title()} onClick="/archive" />
	</div>

	<PageLead
		title={m.archive_standalone_list_title()}
		description={m.archive_standalone_list_description()}
	/>

	<div class="mb-6 flex flex-wrap justify-center gap-3">
		<Button
			label={m.archive_new_standalone()}
			onClick="/archive/new-standalone"
			icon={FaIconType.Add}
			highlighted
		/>
		<Button
			label={m.archive_import_button()}
			onClick="/archive/import?from=standalone"
			icon={FaIconType.Import}
		/>
	</div>

	<DatabaseGate>
		{#snippet children(doc)}
			{@const data = standaloneListData(doc, params)}
			<ArchiveListView
				basePath="/archive/standalone"
				items={data.items}
				totalCount={data.totalCount}
				filteredIds={data.filteredIds}
				currentPage={params.page}
				name={params.name}
				namePlaceholder={m.archive_standalone_search_placeholder()}
				sort={params.sort}
				{sortOptions}
				activeFilters={filters.activeCount}
				onOpenFilters={filters.show}
				onClearFilters={filters.clear}
				exportSuffix="-standalones"
				exportSelectedLabel={m.archive_export_selected_standalone()}
				emptyText={m.archive_no_standalones()}
			>
				{#snippet table(standalones, sel)}
					<StandaloneArchiveTable {standalones} {sel} />
				{/snippet}
				{#snippet item(s, sel)}
					<StandaloneArchiveListItem
						standalone={s}
						selectable={sel.selectionMode}
						selected={sel.selected}
						onToggle={sel.toggle}
					/>
				{/snippet}
			</ArchiveListView>

			<StandaloneFilterModal
				isOpen={filters.open}
				options={data.filterOptions}
				drafts={filters.drafts}
				onToggle={filters.toggle}
				onClear={filters.clear}
				onApply={filters.apply}
				onClose={filters.close}
			/>
		{/snippet}
	</DatabaseGate>
</MarginFull>
