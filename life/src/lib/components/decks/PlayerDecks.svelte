<!--
@component
One player's decks: import decks or add investigators without a campaign, then search, sort, filter
and page through every deck they played. Selected decks export as an arkham.build data export, and
the detached ones among them can be removed. Search, sort, page and filters live in the URL.
-->
<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import {
		Button,
		Checkbox,
		DeckDisplay,
		FaIconType,
		getToastContext,
		ImportDecksModal,
		Modal,
		Pagination,
		RadioButtons,
		TextInput
	} from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import { createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import AddInvestigatorModal, {
		type AddedInvestigator
	} from '$lib/components/archive/edit/AddInvestigatorModal.svelte';
	import {
		buildDeckFromVersions,
		chainUpdatedAt,
		importedVersions
	} from '$lib/components/archive/edit/deck-records';
	import { ListFilters } from '$lib/components/archive/list-filters.svelte';
	import { gotoKeepingFocus } from '$lib/components/archive/list-navigation';
	import { DECK_PAGE_SIZE, listParam, pageOf } from '$lib/components/archive/list-url';
	import { databaseStore } from '$lib/database/database.svelte';
	import { sortFreeImport } from '$lib/database/deck-identity';
	import { arkhamBuildExport } from '$lib/database/arkham-build-export';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { fileStem } from '$lib/database/file-format';
	import { saveBinaryFile } from '$lib/save-file';
	import {
		DECK_SORTS,
		deckListData,
		decksOf,
		type DeckListParams,
		type DeckSort,
		DECK_KINDS,
		type DeckKind,
		type DeckSource,
		type ListDeck
	} from '$lib/database/deck-list';
	import {
		allPlayers,
		findFreeDeck,
		type DatabaseDocument,
		type LocalPlayer
	} from '$lib/database/document';
	import DeckFilterModal, { DECK_FACETS, type DeckFacet } from './DeckFilterModal.svelte';
	import DeckListItem from './DeckListItem.svelte';
	import DeckTable from './DeckTable.svelte';
	import FreeDeckEditModal from './FreeDeckEditModal.svelte';

	interface Props {
		doc: DatabaseDocument;
		player: LocalPlayer;
	}
	let { doc, player }: Props = $props();

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	const basePath = untrack(() => `/decks/${player.playerCode}`);
	const filters = new ListFilters<DeckFacet>(basePath, DECK_FACETS);

	const params = $derived.by((): DeckListParams => {
		const sort = page.url.searchParams.get('sort') as DeckSort | null;
		const kind = page.url.searchParams.get('kind') as DeckKind | null;
		return {
			page: pageOf(page.url),
			pageSize: DECK_PAGE_SIZE,
			name: page.url.searchParams.get('name') ?? '',
			sort: sort && DECK_SORTS.includes(sort) ? sort : 'date',
			investigators: listParam(page.url, 'inv'),
			cards: listParam(page.url, 'card'),
			classes: listParam(page.url, 'cls'),
			sources: listParam(page.url, 'src') as DeckSource[],
			campaigns: listParam(page.url, 'camp'),
			kind: kind && DECK_KINDS.includes(kind) ? kind : null
		};
	});
	const data = $derived(deckListData(doc, player.playerCode, params));
	/** The table, one line per deck, unless tiles of each deck's banner are asked for. */
	const layout = $derived(page.url.searchParams.get('view') === 'tiles' ? 'tiles' : 'table');
	const filtered = $derived(params.name || filters.activeCount > 0 || params.kind);
	const pageCount = $derived(Math.max(1, Math.ceil(data.totalCount / DECK_PAGE_SIZE)));

	const sortOptions = [
		{ value: 'date', label: m.decks_page_sort_date() },
		{ value: 'investigator', label: m.decks_page_sort_investigator() },
		{ value: 'xp', label: m.decks_page_sort_xp() },
		{ value: 'upgrades', label: m.decks_page_sort_upgrades() },
		{ value: 'name', label: m.decks_page_sort_name() }
	];

	function navigate(next: {
		name?: string;
		sort?: string;
		kind?: string;
		view?: string;
		page?: number;
	}) {
		const sp = new URLSearchParams(page.url.searchParams.toString());
		if (next.name !== undefined) {
			if (next.name) sp.set('name', next.name);
			else sp.delete('name');
		}
		if (next.sort !== undefined) sp.set('sort', next.sort);
		if (next.kind !== undefined) {
			if (next.kind) sp.set('kind', next.kind);
			else sp.delete('kind');
		}
		if (next.view !== undefined) {
			if (next.view === 'tiles') sp.set('view', 'tiles');
			else sp.delete('view');
		}
		sp.set('page', String(next.page ?? 1));
		void gotoKeepingFocus(`${basePath}?${sp.toString()}`).then(() => {
			// A new page lands on the page buttons above the list, showing its number.
			if (next.page !== undefined) listTop?.scrollIntoView({ block: 'start' });
		});
	}

	/** The page buttons above the list. */
	let listTop = $state<HTMLElement | undefined>();

	// The search box is the source of truth while typing; the URL only re-seeds it on back/forward.
	let nameInput = $state(untrack(() => params.name));
	afterNavigate(({ type }) => {
		if (type === 'popstate') nameInput = params.name;
	});
	let nameDebounce: ReturnType<typeof setTimeout> | null = null;
	function handleNameInput(value: string) {
		nameInput = value;
		if (nameDebounce) clearTimeout(nameDebounce);
		nameDebounce = setTimeout(() => navigate({ name: value }), 350);
	}
	function clearName() {
		nameInput = '';
		if (nameDebounce) clearTimeout(nameDebounce);
		navigate({ name: '' });
	}

	// ─── Import decks without a campaign ─────────────────────────────────────────
	let importOpen = $state(false);
	// Bumped after the close transition to remount a fresh import modal (bumping on open skips its fade).
	let importKey = $state(0);
	function closeImport() {
		importOpen = false;
		setTimeout(() => importKey++, 250);
	}
	function importFree(decks: Deck[], failed: { input: string }[] = []) {
		closeImport();
		const current = databaseStore.doc;
		if (!current) return;
		const sorted = sortFreeImport(
			current,
			decks.map((deck) => {
				const { investigator, chain } = importedVersions(deck, false);
				return { investigator, versions: chain };
			})
		);
		const added = databaseStore.addFreeDecks(
			player.playerCode,
			sorted.keep.map((c) => ({
				investigator: c.investigator,
				versions: c.versions,
				date: chainUpdatedAt(c.versions)
			}))
		);
		const parts = [
			added.length
				? m.decks_page_imported({ count: added.length })
				: m.decks_page_nothing_imported(),
			sorted.inCampaign ? m.decks_page_skipped_in_campaign({ count: sorted.inCampaign }) : '',
			sorted.alreadyFree ? m.decks_page_skipped_detached({ count: sorted.alreadyFree }) : '',
			sorted.repeated ? m.decks_page_skipped_repeated({ count: sorted.repeated }) : '',
			failed.length ? m.decks_page_failed({ count: failed.length }) : ''
		].filter(Boolean);
		const text = parts.join(' ');
		if (added.length) toast.success(text);
		else toast.error(text);
	}

	// ─── Add investigators played without a recorded deck ────────────────────────
	let addOpen = $state(false);
	function addInvestigators(picked: AddedInvestigator[], date: number | null) {
		addOpen = false;
		const plays = picked.flatMap((p) =>
			Array.from({ length: p.times }, () => ({ investigator: p.investigator, versions: [], date }))
		);
		const added = databaseStore.addFreeDecks(player.playerCode, plays);
		if (added.length) toast.success(m.decks_page_added({ count: added.length }));
	}

	// ─── Select and export, as arkham.build's data export (by id; survives sort, filter and paging) ──
	let selectionMode = $state(false);
	let selected = $state(new Set<string>());
	const visibleIds = $derived(data.items.map((d) => d.id));
	const selectedDecks = $derived(decksOf(doc, player.playerCode).filter((d) => selected.has(d.id)));
	/** Only a deck with a decklist exports. */
	const exportableSelected = $derived(selectedDecks.filter((d) => d.versions.length));
	/** Only a detached deck is removed here; a campaign's or standalone's deck is part of it. */
	const removableSelected = $derived(selectedDecks.filter((d) => d.source === 'detached'));
	const allVisibleSelected = $derived(
		visibleIds.length > 0 && visibleIds.every((id) => selected.has(id))
	);
	function setSelected(ids: string[], on: boolean) {
		const next = new Set(selected);
		for (const id of ids) {
			if (on) next.add(id);
			else next.delete(id);
		}
		selected = next;
	}
	/** While selecting, a click anywhere on a deck but its title (which opens it) or its tick flips it. */
	function toggleFromCard(e: MouseEvent, d: ListDeck) {
		if (!selectionMode) return;
		if ((e.target as Element).closest('[role=button], a, button, label, input')) return;
		setSelected([d.id], !selected.has(d.id));
	}
	async function exportDecks(ids: Iterable<string>) {
		const wanted = new Set(ids);
		const decks = decksOf(doc, player.playerCode).filter((d) => wanted.has(d.id));
		const out = arkhamBuildExport(decks.map((d) => d.versions));
		if (!out.written) return;
		const saved = await saveBinaryFile({
			suggestedName: `${fileStem('arkham-life', player.name, '-decks')}.json`,
			data: new Blob([out.json], { type: 'application/json' }),
			mime: 'application/json',
			extension: '.json',
			description: m.decks_page_export_file()
		});
		if (!saved) return;
		const parts = [
			m.decks_page_exported({ count: out.written }),
			out.repeated ? m.decks_page_export_repeated({ count: out.repeated }) : ''
		];
		toast.success(parts.filter(Boolean).join(' '));
	}

	// ─── One deck ───────────────────────────────────────────────────────────────
	let viewing = $state.raw<Deck | null>(null);
	function view(d: ListDeck) {
		viewing = buildDeckFromVersions(d.versions, cardResolver, tabooLists);
	}
	let removeAsk = $state(false);
	function removeSelected() {
		removeAsk = false;
		const ids = removableSelected.map((d) => d.id);
		databaseStore.removeFreeDecks(ids);
		setSelected(ids, false);
		toast.success(m.decks_page_removed({ count: ids.length }));
	}

	let editingId = $state<string | null>(null);
	const editing = $derived(editingId ? (findFreeDeck(doc, editingId) ?? null) : null);
</script>

<div class="mb-6 flex flex-wrap justify-center gap-3">
	<Button
		label={m.decks_page_import_urls()}
		icon={FaIconType.Import}
		onClick={() => (importOpen = true)}
	/>
	<Button
		label={m.decks_arkham_build_button()}
		icon={FaIconType.Import}
		onClick={`/decks/${player.playerCode}/arkham-build`}
	/>
	<Button
		label={m.archive_add_investigator()}
		icon={FaIconType.Investigator}
		onClick={() => (addOpen = true)}
	/>
</div>

<div class="mb-4">
	<RadioButtons
		label={m.decks_page_kind()}
		selectedValue={params.kind ?? 'all'}
		onChange={(v) => navigate({ kind: v === 'all' ? '' : v })}
		choices={[
			{ value: 'all', label: m.decks_page_kind_all() },
			// A player-cards-only build records no campaigns, so no deck is tied to one.
			...(playerCardsOnly ? [] : [{ value: 'archive', label: m.decks_page_kind_archive() }]),
			{ value: 'detached', label: m.decks_page_kind_detached() },
			{ value: 'investigator', label: m.decks_page_kind_investigator() }
		]}
	/>
</div>

<div class="mb-4 flex flex-wrap items-end gap-4">
	<div class="flex items-end gap-2">
		<TextInput
			label={m.common_search_label()}
			value={nameInput}
			oninput={handleNameInput}
			placeholder={m.decks_page_search_placeholder()}
		/>
		{#if nameInput}
			<div class="mb-2">
				<Button label={m.common_clear()} icon={FaIconType.Clear} hideLabel onClick={clearName} />
			</div>
		{/if}
	</div>
	<div class="mb-2">
		<RadioButtons
			label={m.common_sort_label()}
			selectedValue={params.sort}
			onChange={(v) => navigate({ sort: v })}
			choices={sortOptions}
		/>
	</div>
	<div class="mb-2">
		<RadioButtons
			label={m.decks_page_layout()}
			selectedValue={layout}
			onChange={(v) => navigate({ view: v })}
			choices={[
				{
					value: 'table',
					label: m.decks_page_layout_table(),
					icon: FaIconType.CardViewModeList
				},
				{
					value: 'tiles',
					label: m.decks_page_layout_tiles(),
					icon: FaIconType.CardViewModeIcons
				}
			]}
		/>
	</div>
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

{#if data.items.length === 0}
	<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
		{data.allCount ? m.decks_page_no_match() : m.decks_page_empty()}
	</p>
{:else}
	<!-- Selection / export bar -->
	<div class="mb-4 flex flex-wrap items-center gap-3">
		<Checkbox
			label={m.archive_enable_selection()}
			checked={selectionMode}
			onChange={() => {
				selectionMode = !selectionMode;
				if (!selectionMode) selected = new Set();
			}}
		/>
		{#if !selectionMode}
			<div class="ml-auto">
				<Button
					label={filtered
						? m.archive_export_all_filtered({ count: data.exportableIds.length })
						: m.archive_export_all({ count: data.exportableIds.length })}
					icon={FaIconType.Export}
					disabled={data.exportableIds.length === 0}
					onClick={() => exportDecks(data.exportableIds)}
				/>
			</div>
		{:else}
			<Checkbox
				label={m.archive_select_all_visible()}
				checked={allVisibleSelected}
				onChange={() => setSelected(visibleIds, !allVisibleSelected)}
			/>
			{#if selected.size > 0}
				<span class="text-primary-500 dark:text-primary-400 text-sm">
					{m.archive_selected_count({ count: selected.size })}
				</span>
				<Button
					label={m.common_clear()}
					icon={FaIconType.Clear}
					onClick={() => (selected = new Set())}
				/>
			{/if}
			<div class="ml-auto flex flex-wrap gap-2">
				<Button
					label={m.decks_page_remove_selected({ count: removableSelected.length })}
					icon={FaIconType.Delete}
					danger
					disabled={removableSelected.length === 0}
					onClick={() => (removeAsk = true)}
				/>
				<Button
					label={m.decks_page_export_selected()}
					icon={FaIconType.Export}
					highlighted
					disabled={exportableSelected.length === 0}
					onClick={() => exportDecks(exportableSelected.map((d) => d.id))}
				/>
			</div>
		{/if}
	</div>

	{#if pageCount > 1}
		<div bind:this={listTop} class="mb-4 flex scroll-mt-16 justify-center">
			<Pagination page={params.page} {pageCount} onChange={(p) => navigate({ page: p })} />
		</div>
	{/if}
	{#if layout === 'table'}
		<DeckTable
			decks={data.items}
			onView={view}
			onEdit={(d) => (editingId = d.id)}
			selectable={selectionMode}
			{selected}
			onToggle={(id, on) => setSelected([id], on)}
		/>
	{:else}
		<div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
			{#each data.items as deck (deck.id)}
				<!-- Wrapped: DeckBanner renders a helper svg sibling that would take its own cell. -->
				<!-- The tick inside is the keyboard's way to select; this only widens where a pointer can. -->
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div
					class={[
						'flex min-w-0 flex-col',
						selectionMode && 'cursor-pointer',
						selectionMode &&
							selected.has(deck.id) &&
							'outline-secondary-500 dark:outline-secondary-400 outline-2 outline-offset-2'
					]}
					onclick={(e) => toggleFromCard(e, deck)}
				>
					<DeckListItem
						{deck}
						onView={() => view(deck)}
						onEdit={() => (editingId = deck.id)}
						selectable={selectionMode}
						selected={selected.has(deck.id)}
						onToggle={(on) => setSelected([deck.id], on)}
					/>
				</div>
			{/each}
		</div>
	{/if}
	<div class="mt-6 flex justify-center">
		<Pagination page={params.page} {pageCount} onChange={(p) => navigate({ page: p })} />
	</div>
{/if}

<DeckFilterModal
	isOpen={filters.open}
	options={data.options}
	drafts={filters.drafts}
	onToggle={filters.toggle}
	onSet={filters.set}
	onClear={filters.clear}
	onApply={filters.apply}
	onClose={filters.close}
/>

{#key importKey}
	<ImportDecksModal
		{cardResolver}
		taboos={tabooLists}
		confirmButtonText={m.archive_import_decks()}
		isOpen={importOpen}
		onClose={closeImport}
		onConfirm={importFree}
		previewMode="campaign"
		batchImport
		deckFiles
	/>
{/key}

<AddInvestigatorModal
	isOpen={addOpen}
	help={m.decks_page_add_investigator_help()}
	plays
	onClose={() => (addOpen = false)}
	onAdd={addInvestigators}
/>

<FreeDeckEditModal deck={editing} players={allPlayers(doc)} onClose={() => (editingId = null)} />

<ConfirmModal
	isOpen={removeAsk}
	title={m.decks_page_remove_selected({ count: removableSelected.length })}
	confirmLabel={m.decks_page_remove()}
	danger
	onConfirm={removeSelected}
	onCancel={() => (removeAsk = false)}
>
	{m.decks_page_remove_confirm({ count: removableSelected.length })}
	{#if removableSelected.length < selectedDecks.length}
		{m.decks_page_remove_keeps_archive()}
	{/if}
</ConfirmModal>

<Modal
	isOpen={viewing !== null}
	onClose={() => (viewing = null)}
	title={m.decks_page_view()}
	maxWidth="full"
>
	{#if viewing}
		<DeckDisplay deck={viewing} {cardResolver} mode="campaign" />
	{/if}
</Modal>
