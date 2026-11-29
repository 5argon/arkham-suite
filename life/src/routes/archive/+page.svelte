<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { BackButton, Button, FaIconType, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { preloader } from '$lib/preload/preloader.svelte';
	import ArchivedCampaignListItem from '$lib/components/archive/ArchivedCampaignListItem.svelte';
	import ArchiveListView from '$lib/components/archive/ArchiveListView.svelte';
	import FilterModal, {
		CAMPAIGN_FACETS,
		type CampaignFacet
	} from '$lib/components/archive/FilterModal.svelte';
	import { ListFilters } from '$lib/components/archive/list-filters.svelte';
	import { pageOf } from '$lib/components/archive/list-url';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();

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
		<Button
			label={m.archive_import_export_button()}
			onClick="/archive/import-export"
			icon={FaIconType.Import}
		/>
	</div>

	<ArchiveListView
		basePath="/archive"
		items={data.campaigns}
		totalCount={data.totalCount}
		filteredIds={data.filteredIds}
		currentPage={pageOf(page.url)}
		name={page.url.searchParams.get('name') ?? ''}
		namePlaceholder={m.archive_filter_name_placeholder()}
		sort={page.url.searchParams.get('sort') ?? 'date'}
		{sortOptions}
		activeFilters={filters.activeCount}
		onOpenFilters={filters.show}
		onClearFilters={filters.clear}
		exportSuffix="-campaigns"
		exportDescription={m.archive_export_zip_campaigns()}
		exportSelectedLabel={m.archive_export_selected()}
		emptyText={m.archive_no_campaigns()}
	>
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
		playGroups={databaseStore.doc?.playGroups ?? []}
		drafts={filters.drafts}
		onToggle={filters.toggle}
		onSet={filters.set}
		onClear={filters.clear}
		onApply={filters.apply}
		onClose={filters.close}
	/>
</MarginFull>
