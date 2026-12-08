<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { BackButton, Button, FaIconType, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		listData,
		type ListParams,
		type ListSort,
		type OutcomeFilter
	} from '$lib/database/archive-list';
	import type { SoloType } from '$lib/database/document';
	import type { DraftFilter } from '$lib/database/repository';
	import { preloader } from '$lib/preload/preloader.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ArchivedCampaignListItem from '$lib/components/archive/ArchivedCampaignListItem.svelte';
	import ArchivedCampaignTable from '$lib/components/archive/ArchivedCampaignTable.svelte';
	import ArchiveListView from '$lib/components/archive/ArchiveListView.svelte';
	import FilterModal, {
		CAMPAIGN_FACETS,
		type CampaignFacet
	} from '$lib/components/archive/FilterModal.svelte';
	import { ListFilters } from '$lib/components/archive/list-filters.svelte';
	import { listParam, pageOf, PAGE_SIZE } from '$lib/components/archive/list-url';

	/** The list the URL asks for. */
	const params = $derived<ListParams>({
		page: pageOf(page.url),
		pageSize: PAGE_SIZE,
		name: page.url.searchParams.get('name') ?? '',
		sort: (page.url.searchParams.get('sort') ?? 'date') as ListSort,
		campaigns: listParam(page.url, 'camp'),
		players: listParam(page.url, 'who'),
		investigators: listParam(page.url, 'inv'),
		outcomes: listParam(page.url, 'outcome') as OutcomeFilter[],
		playerCounts: listParam(page.url, 'pc')
			.map(Number)
			.filter((n) => !Number.isNaN(n)),
		solo: listParam(page.url, 'solo') as SoloType[],
		draftModes: listParam(page.url, 'draft') as DraftFilter[]
	});

	onMount(() => preloader.warmSection('archive'));

	const sortOptions = [
		{ value: 'date', label: m.archive_sort_date() },
		{ value: 'campaign', label: m.archive_sort_campaign() },
		{ value: 'difficulty', label: m.archive_sort_difficulty() }
	];

	const filters = new ListFilters<CampaignFacet>('/archive', CAMPAIGN_FACETS);
</script>

<svelte:head>
	<title>{m.archive_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>
	<PageLead description={m.archive_description()} title={m.archive_title()} />

	<div class="mb-6 flex flex-wrap justify-center gap-3">
		<Button
			label={m.archive_new_campaign()}
			onClick="/archive/new"
			icon={FaIconType.Add}
			highlighted
		/>
		<Button
			label={m.archive_go_standalone()}
			onClick="/archive/standalone"
			icon={FaIconType.StandaloneSource}
		/>
		<Button label={m.archive_import_button()} onClick="/archive/import" icon={FaIconType.Import} />
	</div>

	<DatabaseGate>
		{#snippet children(doc)}
			{@const data = listData(doc, params)}
			<ArchiveListView
				basePath="/archive"
				items={data.campaigns}
				totalCount={data.totalCount}
				filteredIds={data.filteredIds}
				currentPage={params.page}
				name={params.name}
				namePlaceholder={m.archive_filter_name_placeholder()}
				sort={params.sort}
				{sortOptions}
				activeFilters={filters.activeCount}
				onOpenFilters={filters.show}
				onClearFilters={filters.clear}
				exportSuffix="-campaigns"
				exportSelectedLabel={m.archive_export_selected()}
				emptyText={m.archive_no_campaigns()}
			>
				{#snippet table(campaigns, sel)}
					<ArchivedCampaignTable {campaigns} {sel} />
				{/snippet}
				{#snippet item(campaign, sel)}
					<ArchivedCampaignListItem
						{campaign}
						selectable={sel.selectionMode}
						selected={sel.selected}
						onToggle={sel.toggle}
					/>
				{/snippet}
			</ArchiveListView>

			<FilterModal
				isOpen={filters.open}
				options={data.filterOptions}
				playGroups={doc.playGroups}
				drafts={filters.drafts}
				onToggle={filters.toggle}
				onSet={filters.set}
				onClear={filters.clear}
				onApply={filters.apply}
				onClose={filters.close}
			/>
		{/snippet}
	</DatabaseGate>
</MarginFull>
