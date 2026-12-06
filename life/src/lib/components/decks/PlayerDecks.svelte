<!--
@component
One player's decks: import decks or add investigators without a campaign, then search, sort, filter
and page through every deck they played. Search, sort, page and filters live in the URL.
-->
<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import {
		Button,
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
	import {
		DECK_SORTS,
		deckListData,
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
	import FreeDeckEditModal from './FreeDeckEditModal.svelte';

	interface Props {
		doc: DatabaseDocument;
		player: LocalPlayer;
	}
	let { doc, player }: Props = $props();

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	const basePath = untrack(() => `/decks/${player.uid}`);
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
	const data = $derived(deckListData(doc, player.uid, params));
	const pageCount = $derived(Math.max(1, Math.ceil(data.totalCount / DECK_PAGE_SIZE)));

	const sortOptions = [
		{ value: 'date', label: m.decks_page_sort_date() },
		{ value: 'investigator', label: m.decks_page_sort_investigator() },
		{ value: 'xp', label: m.decks_page_sort_xp() },
		{ value: 'upgrades', label: m.decks_page_sort_upgrades() },
		{ value: 'name', label: m.decks_page_sort_name() }
	];

	function navigate(next: { name?: string; sort?: string; kind?: string; page?: number }) {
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
			player.uid,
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
		const added = databaseStore.addFreeDecks(player.uid, plays);
		if (added.length) toast.success(m.decks_page_added({ count: added.length }));
	}

	// ─── One deck ───────────────────────────────────────────────────────────────
	let viewing = $state.raw<Deck | null>(null);
	function view(d: ListDeck) {
		viewing = buildDeckFromVersions(d.versions, cardResolver, tabooLists);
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
		onClick={`/decks/${player.uid}/arkham-build`}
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
	{#if pageCount > 1}
		<div bind:this={listTop} class="mb-4 flex scroll-mt-16 justify-center">
			<Pagination page={params.page} {pageCount} onChange={(p) => navigate({ page: p })} />
		</div>
	{/if}
	<div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
		{#each data.items as deck (deck.id)}
			<!-- Wrapped: DeckBanner renders a helper svg sibling that would take its own cell. -->
			<div class="flex min-w-0 flex-col">
				<DeckListItem {deck} onView={() => view(deck)} onEdit={() => (editingId = deck.id)} />
			</div>
		{/each}
	</div>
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
