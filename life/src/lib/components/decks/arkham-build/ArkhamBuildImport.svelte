<!--
@component
Import decks from an arkham.build data export into one player's decks. Every deck that can come in
does, unless removed. Steps first take out the usual: the decks already in the Campaign Archive
(they stay out) and those never upgraded (out unless kept). The review then lists the rest to sort,
filter and remove more from, by deck, by selection, or everything outside a filter; removed decks
can be put back. The import can be undone until the page is left. Leaving, or reading another file,
after removing decks asks first.
-->
<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { tick, type Snippet } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import {
		Button,
		Checkbox,
		DeckDisplay,
		FaIconType,
		getToastContext,
		Modal,
		Pagination,
		RadioButtons,
		TextInput
	} from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import { buildDeckFromVersions } from '$lib/components/archive/edit/deck-records';
	import { DECK_PAGE_SIZE } from '$lib/components/archive/list-url';
	import {
		ArkhamBuildFileError,
		activeFacetCount,
		archiveOwners,
		emptyFacets,
		importSteps,
		planArkhamBuildImport,
		queryRows,
		readArkhamBuildExport,
		reviewArkhamBuildChains,
		type ArkhamBuildChain,
		type ArkhamBuildStorage,
		type ImportDate,
		type ReviewRow,
		type RowQuery,
		type RowFacets,
		type RowSort
	} from '$lib/database/arkham-build-import';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findPlayer, type DatabaseDocument, type LocalPlayer } from '$lib/database/document';
	import { decksHref } from '../decks-href';
	import ImportConfirmModal from './ImportConfirmModal.svelte';
	import ImportDeckRow from './ImportDeckRow.svelte';
	import ImportDeckTable from './ImportDeckTable.svelte';
	import ImportFilterModal from './ImportFilterModal.svelte';

	interface Props {
		doc: DatabaseDocument;
		/** Every new deck goes to them. */
		/** Whose the decks become; null for no player. */
		player: LocalPlayer | null;
	}
	let { doc, player }: Props = $props();
	const ownerCode = $derived(player?.playerCode ?? null);

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	// ─── The file ────────────────────────────────────────────────────────────────
	let fileName = $state('');
	let chains = $state.raw<ArkhamBuildChain[] | null>(null);
	let versionCount = $state(0);
	let unreadable = $state(0);
	let fileError = $state<string | null>(null);
	let reading = $state(false);

	/** Decks taken out of the import, by chain id. */
	const removed = new SvelteSet<string>();
	/** Decks of the Campaign Archive brought in anyway, as the player's detached decks. */
	const addAnyway = new SvelteSet<string>();
	let date = $state<ImportDate>('updated');
	/** Decks were removed or put back since the file was read or imported: leaving would lose it. */
	let edited = $state(false);
	/** A file picked while `edited`, waiting for the visitor to say it may replace the list. */
	let pendingFile = $state.raw<File | null>(null);

	type Step = 'archive' | 'upgrades' | 'tags' | 'review';
	/** Opened after a file is read: what the steps are for. */
	let introOpen = $state(false);
	let step = $state<Step>('review');

	function pickFile(file: File) {
		if (edited) pendingFile = file;
		else void readFile(file);
	}

	async function readFile(file: File) {
		reading = true;
		fileError = null;
		try {
			const read = readArkhamBuildExport(JSON.parse(await file.text()));
			fileName = file.name;
			chains = read.chains;
			versionCount = read.versionCount;
			unreadable = read.unreadable;
			removed.clear();
			addAnyway.clear();
			archiveOwner = undefined;
			edited = false;
			selected.clear();
			selecting = false;
			listing = 'in';
			search = '';
			facets = emptyFacets();
			pageNo = 1;
			// The decks unlikely played are out from the start; their step can bring them back.
			for (const row of groups.unlikelyPlayed) removed.add(row.chain.id);
			tagRemoved.clear();
			tagApplied = [];
			goTo(steps[0]);
			introOpen = steps.length > 1;
		} catch (e) {
			fileError =
				e instanceof ArkhamBuildFileError || e instanceof SyntaxError
					? m.decks_arkham_build_not_export()
					: m.decks_arkham_build_unreadable_file({
							error: e instanceof Error ? e.message : String(e)
						});
		} finally {
			reading = false;
		}
	}

	const rows = $derived(chains ? reviewArkhamBuildChains(doc, chains) : []);
	const groups = $derived(importSteps(rows));
	/** The steps this file has: the first two only when they have decks to show. */
	const steps = $derived<Step[]>([
		...(groups.inArchive.length || groups.nothingNew.length ? (['archive'] as const) : []),
		...(groups.unlikelyPlayed.length ? (['upgrades'] as const) : []),
		...(groups.importable.some((r) => r.chain.tags.length) ? (['tags'] as const) : []),
		'review'
	]);
	const stepTitle: Record<Step, () => string> = {
		archive: m.decks_arkham_build_step_archive,
		upgrades: m.decks_arkham_build_step_upgrades,
		tags: m.decks_arkham_build_step_tags,
		review: m.decks_arkham_build_step_review
	};
	/** What each step does, said in the introduction. */
	const stepExplained: Record<Step, () => string> = {
		archive: m.decks_arkham_build_intro_step_archive,
		upgrades: m.decks_arkham_build_intro_step_upgrades,
		tags: m.decks_arkham_build_intro_step_tags,
		review: m.decks_arkham_build_intro_step_review
	};
	const playerName = (playerCode: string | null) =>
		playerCode === null ? m.decks_no_player() : (findPlayer(doc, playerCode)?.name ?? playerCode);

	function goTo(next: Step) {
		// The tag choices take decks out when the step is left, and give them back when it opens again.
		if (step === 'tags' && next !== 'tags') {
			tagApplied = tagOut.map((r) => r.chain.id);
			setRemoved(tagApplied, true);
		} else if (next === 'tags' && step !== 'tags') {
			setRemoved(tagApplied, false);
			tagApplied = [];
		}
		step = next;
		pageNo = 1;
		window.scrollTo({ top: 0 });
	}
	function nextStep() {
		const i = steps.indexOf(step);
		goTo(steps[Math.min(i + 1, steps.length - 1)]);
	}

	const byId = $derived(new Map(rows.map((r) => [r.chain.id, r])));

	/** Take decks out of the import or bring them in: a deck of the Campaign Archive comes in only
	 *  anyway, and only where it isn't the player's already. */
	function setRemoved(ids: Iterable<string>, out: boolean) {
		for (const id of ids) {
			const r = byId.get(id);
			if (r?.standing.kind === 'recorded') {
				if (out) addAnyway.delete(id);
				else addAnyway.add(id);
			} else if (out) removed.add(id);
			else removed.delete(id);
		}
		edited = true;
	}

	// ─── The tags step ───────────────────────────────────────────────────────────
	/** Stands for the decks without tags among the tags. */
	const NO_TAG = '';
	/** The tags unticked: their decks come out. Every tag starts ticked. */
	const tagRemoved = new SvelteSet<string>();
	/** What the tag choices took out when the step was last left. */
	let tagApplied: string[] = [];

	const hasTag = (r: ReviewRow, tag: string) =>
		tag === NO_TAG ? r.chain.tags.length === 0 : r.chain.tags.includes(tag);

	/** The decks in the import the ticked tags take out: any with one of them. */
	const tagOut = $derived.by(() =>
		inImport.filter((r) => [...tagRemoved].some((t) => hasTag(r, t)))
	);
	/** Each tag of the decks in the import, with how many have it, most first. */
	const tagCounts = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const r of inImport)
			for (const t of r.chain.tags.length ? r.chain.tags : [NO_TAG])
				counts.set(t, (counts.get(t) ?? 0) + 1);
		return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	});

	function toggleTag(tag: string) {
		if (tagRemoved.has(tag)) tagRemoved.delete(tag);
		else tagRemoved.add(tag);
		pageNo = 1;
		edited = true;
	}

	// ─── The archive step ────────────────────────────────────────────────────────
	/** Whose decks the archive step shows: undefined for all, '' for decks nobody was given. */
	let archiveOwner = $state<string | undefined>(undefined);
	const owners = $derived(archiveOwners(groups.inArchive));
	const archiveShown = $derived(
		archiveOwner === undefined
			? [...groups.inArchive, ...groups.nothingNew]
			: groups.inArchive.filter(
					(r) =>
						r.standing.kind === 'recorded' &&
						r.standing.places.some((p) => (p.ownerCode ?? '') === archiveOwner)
				)
	);
	// ─── Leaving ─────────────────────────────────────────────────────────────────
	/** Where the visitor tried to go while `edited`. */
	let leaveTo = $state<string | null>(null);
	let leaving = false;

	beforeNavigate((nav) => {
		if (!edited || leaving) return;
		// Closing the tab or leaving the site: the browser asks.
		if (nav.type === 'leave') return nav.cancel();
		if (!nav.to) return;
		nav.cancel();
		leaveTo = nav.to.url.pathname + nav.to.url.search + nav.to.url.hash;
	});

	function leave() {
		const to = leaveTo;
		leaveTo = null;
		leaving = true;
		if (to) void goto(to);
	}

	// ─── Paging, for the step lists and the review ───────────────────────────────
	let pageNo = $state(1);
	let listTop = $state<HTMLElement | undefined>();
	const pageOf = <T,>(list: readonly T[]) =>
		list.slice((pageNo - 1) * DECK_PAGE_SIZE, pageNo * DECK_PAGE_SIZE);
	const pagesOf = (list: readonly unknown[]) =>
		Math.max(1, Math.ceil(list.length / DECK_PAGE_SIZE));

	async function goToPage(p: number) {
		pageNo = p;
		await tick();
		listTop?.scrollIntoView({ block: 'start' });
	}

	// ─── The review ──────────────────────────────────────────────────────────────
	/** In the import, or the removed decks to put back. */
	let listing = $state<'in' | 'removed'>('in');
	let search = $state('');
	let sort = $state<RowSort>('updated');
	let facets = $state.raw<RowFacets>(emptyFacets());
	let filtersOpen = $state(false);
	let selecting = $state(false);
	const selected = new SvelteSet<string>();

	const query = $derived<RowQuery>({ search, sort, facets });
	const inImport = $derived([
		...groups.importable.filter((r) => !removed.has(r.chain.id)),
		...groups.inArchive.filter((r) => addAnyway.has(r.chain.id))
	]);
	const removedRows = $derived(groups.importable.filter((r) => removed.has(r.chain.id)));
	/** What the review would hold now: the tags step takes its decks out only when it is left. */
	const leftForReview = $derived(inImport.length - (step === 'tags' ? tagOut.length : 0));
	const listed = $derived(listing === 'in' ? inImport : removedRows);
	const shown = $derived(queryRows(listed, query));
	const narrowed = $derived(search.trim() !== '' || activeFacetCount(facets) > 0);
	/** Decks in the import the search and filters leave out. */
	const outside = $derived.by(() => {
		if (!narrowed) return [];
		const kept = new Set(queryRows(inImport, query).map((r) => r.chain.id));
		return inImport.filter((r) => !kept.has(r.chain.id));
	});
	const pageRows = $derived(pageOf(shown));
	const allOnPageSelected = $derived(
		pageRows.length > 0 && pageRows.every((r) => selected.has(r.chain.id))
	);
	const fileInvestigators = $derived(
		[...new Set(groups.importable.map((r) => r.chain.investigatorCode))].sort((a, b) =>
			investigatorName(a).localeCompare(investigatorName(b))
		)
	);
	const fileClasses = $derived([...new Set(groups.importable.map((r) => r.chain.cls))].sort());
	const fileKept = $derived(
		(['arkhamdb', 'account', 'browser'] as const).filter((k) =>
			groups.importable.some((r) => r.chain.storage === k)
		)
	);

	/** Change what the list shows and go back to its first page. */
	function filter(apply: () => void) {
		apply();
		pageNo = 1;
		selected.clear();
	}

	function toggleSelected(id: string) {
		if (selected.has(id)) selected.delete(id);
		else selected.add(id);
	}

	/** Remove (or, among the removed, put back) the selected decks. */
	function moveSelected() {
		setRemoved(selected, listing === 'in');
		selected.clear();
	}

	const keptLabel: Record<ArkhamBuildStorage, string> = {
		arkhamdb: m.decks_arkham_build_kept_arkhamdb(),
		account: m.decks_arkham_build_kept_account(),
		browser: m.decks_arkham_build_kept_browser()
	};

	function problemLabel(problem: string | null): string | null {
		if (!problem) return null;
		const label =
			{
				too_few_cards: m.decks_arkham_build_problem_too_few_cards(),
				too_many_cards: m.decks_arkham_build_problem_too_many_cards(),
				too_many_copies: m.decks_arkham_build_problem_too_many_copies(),
				investigator: m.decks_arkham_build_problem_investigator()
			}[problem] ?? m.decks_arkham_build_problem_other();
		return m.decks_arkham_build_problem({ problem: label });
	}

	// ─── One deck ───────────────────────────────────────────────────────────────
	let viewing = $state.raw<Deck | null>(null);
	function view(chain: ArkhamBuildChain) {
		viewing = buildDeckFromVersions(chain.versions, cardResolver, tabooLists);
	}

	// ─── The import ──────────────────────────────────────────────────────────────
	const plan = $derived(
		planArkhamBuildImport(rows, removed, ownerCode, date, Date.now(), addAnyway)
	);
	const barText = $derived(
		[
			plan.add.length ? m.decks_arkham_build_bar_add({ count: plan.add.length }) : null,
			plan.update.length ? m.decks_arkham_build_bar_update({ count: plan.update.length }) : null
		]
			.filter(Boolean)
			.join(', ') || m.decks_arkham_build_bar_none()
	);
	let confirming = $state(false);

	/** From the confirm dialog: the decks in the import it warns about, in the review. */
	function showInImport(patch: Partial<RowFacets>) {
		confirming = false;
		step = 'review';
		filter(() => {
			listing = 'in';
			search = '';
			facets = { ...emptyFacets(), ...patch };
		});
		void goToPage(1);
	}

	function apply() {
		confirming = false;
		const final = planArkhamBuildImport(rows, removed, ownerCode, date, Date.now(), addAnyway);
		const updated = databaseStore.importFreeDecks(final);
		if (updated === undefined) return;
		const said = [
			final.add.length
				? m.decks_arkham_build_done_added({
						count: final.add.length,
						player: playerName(ownerCode)
					})
				: '',
			updated ? m.decks_arkham_build_done_updated({ count: updated }) : ''
		];
		toast.success(said.filter(Boolean).join(' '));
		leaving = true;
		void goto(decksHref(ownerCode));
	}
</script>

{#snippet item(
	r: ReviewRow,
	opts: {
		tick?: { checked: boolean; label: string; onChange: () => void } | null;
		dimmed?: boolean;
		onPress?: () => void;
		action?: Snippet;
	}
)}
	<ImportDeckRow
		row={r}
		kept={keptLabel[r.chain.storage]}
		problem={problemLabel(r.chain.problem)}
		{playerName}
		onView={() => view(r.chain)}
		tick={opts.tick}
		dimmed={opts.dimmed}
		onPress={opts.onPress}
		action={opts.action}
	/>
{/snippet}

{#snippet pager(list: readonly unknown[], at: 'top' | 'bottom')}
	{#if pagesOf(list) > 1}
		<div class="flex justify-center {at === 'top' ? 'mb-4' : 'mt-6'}">
			<Pagination page={pageNo} pageCount={pagesOf(list)} onChange={goToPage} />
		</div>
	{/if}
{/snippet}

<section class="mx-auto mb-6 flex max-w-2xl flex-col items-center gap-3 text-center text-sm">
	<div class="flex flex-wrap justify-center gap-2">
		<FilePickerButton
			label={chains ? m.decks_arkham_build_other_file() : m.decks_arkham_build_choose_file()}
			accept=".json,application/json"
			highlighted={!chains}
			disabled={reading}
			onFile={pickFile}
		/>
		<Button
			label={m.decks_arkham_build_help()}
			icon={FaIconType.NoticeInfo}
			onClick="/guides/decks/arkham-build"
			newTab
		/>
	</div>
	{#if reading}<p class="text-primary-500">{m.decks_arkham_build_reading()}</p>{/if}
	{#if fileError}<ErrorNotice>{fileError}</ErrorNotice>{/if}
</section>

{#if chains}
	<p class="mx-auto mb-4 max-w-3xl text-sm text-black dark:text-white">
		{m.decks_arkham_build_file_summary({
			decks: chains.length,
			versions: versionCount,
			file: fileName
		})}
		{#if unreadable}{m.decks_arkham_build_file_unreadable({ count: unreadable })}{/if}
	</p>

	<!-- The steps, each one a way back to it. -->
	<ol class="mb-5 flex flex-wrap gap-2 text-sm">
		{#each steps as s, i (s)}
			<li>
				<Button
					label={m.decks_arkham_build_step({ n: i + 1, title: stepTitle[s]() })}
					highlighted={s === step}
					onClick={() => goTo(s)}
				/>
			</li>
		{/each}
	</ol>

	<div bind:this={listTop} class="scroll-mt-16"></div>

	{#if step === 'archive'}
		<div class="mb-4 flex max-w-3xl flex-col gap-2 text-sm text-black dark:text-white">
			{#if groups.inArchive.length}
				<p>
					{m.decks_arkham_build_archive_body({ count: groups.inArchive.length })}
				</p>
			{/if}
			{#if groups.nothingNew.length}
				<p>{m.decks_arkham_build_nothing_new_body({ count: groups.nothingNew.length })}</p>
			{/if}
		</div>
		{#if owners.length}
			<!-- Whose they are there, each a filter: the odd ones out show up. -->
			<div class="mb-4">
				<p class="text-primary-700 dark:text-primary-200 mb-1 text-sm font-semibold">
					{m.decks_arkham_build_archive_owners()}
				</p>
				<div class="flex flex-wrap gap-2">
					<Button
						label={m.decks_arkham_build_archive_owner_all({
							count: groups.inArchive.length + groups.nothingNew.length
						})}
						highlighted={archiveOwner === undefined}
						onClick={() => {
							archiveOwner = undefined;
							pageNo = 1;
						}}
					/>
					{#each owners as o (o.playerCode ?? '')}
						<Button
							label={`${o.playerCode ? o.name : m.decks_arkham_build_archive_owner_none()} (${o.decks})`}
							highlighted={archiveOwner === (o.playerCode ?? '')}
							onClick={() => {
								archiveOwner = o.playerCode ?? '';
								pageNo = 1;
							}}
						/>
					{/each}
				</div>
			</div>
		{/if}
		{@render pager(archiveShown, 'top')}
		<ImportDeckTable>
			{#each pageOf(archiveShown) as r (r.chain.id)}
				{@const can = r.standing.kind === 'recorded'}
				{@const on = addAnyway.has(r.chain.id)}
				{@render item(r, {
					tick: can
						? {
								checked: on,
								label: m.decks_arkham_build_add_anyway(),
								onChange: () => setRemoved([r.chain.id], on)
							}
						: null,
					dimmed: !on,
					onPress: can ? () => setRemoved([r.chain.id], on) : undefined
				})}
			{/each}
		</ImportDeckTable>
		{@render pager(archiveShown, 'bottom')}
	{:else if step === 'upgrades'}
		<div class="mb-4 flex max-w-3xl flex-col gap-2 text-sm text-black dark:text-white">
			<p>{m.decks_arkham_build_upgrades_body({ count: groups.unlikelyPlayed.length })}</p>
		</div>
		{@render pager(groups.unlikelyPlayed, 'top')}
		<ImportDeckTable>
			{#each pageOf(groups.unlikelyPlayed) as r (r.chain.id)}
				{@const keep = !removed.has(r.chain.id)}
				{@render item(r, {
					tick: {
						checked: keep,
						label: m.decks_arkham_build_keep(),
						onChange: () => setRemoved([r.chain.id], keep)
					},
					dimmed: !keep,
					onPress: () => setRemoved([r.chain.id], keep)
				})}
			{/each}
		</ImportDeckTable>
		{@render pager(groups.unlikelyPlayed, 'bottom')}
	{:else if step === 'tags'}
		<div class="mb-4 flex max-w-3xl flex-col gap-2 text-sm text-black dark:text-white">
			<p>{m.decks_arkham_build_tags_body()}</p>
		</div>
		<div class="mb-6 grid grid-cols-1 gap-x-6 gap-y-2 lg:grid-cols-2">
			{#each tagCounts as [tag, count] (tag)}
				<div
					class="border-primary-200 dark:border-primary-700 flex items-center gap-2 border-b pb-2"
				>
					<Checkbox
						small
						hideLabel
						label={m.decks_arkham_build_tag_keep({ tag: tag || m.decks_arkham_build_tag_none() })}
						checked={!tagRemoved.has(tag)}
						onChange={() => toggleTag(tag)}
					/>
					<button
						type="button"
						title={tag || undefined}
						class="min-w-0 flex-1 cursor-pointer truncate text-left text-sm text-black dark:text-white {tag
							? ''
							: 'italic'}"
						onclick={() => toggleTag(tag)}
					>
						{tag || m.decks_arkham_build_tag_none()}
					</button>
					<span class="text-primary-500 dark:text-primary-400 text-xs tabular-nums">{count}</span>
				</div>
			{/each}
		</div>
		{#if tagOut.length}
			<p class="text-primary-700 dark:text-primary-200 mb-3 text-sm font-semibold">
				{m.decks_arkham_build_tags_out({ count: tagOut.length })}
			</p>
			{@render pager(tagOut, 'top')}
			<ImportDeckTable>
				{#each pageOf(tagOut) as r (r.chain.id)}
					{@render item(r, { dimmed: true })}
				{/each}
			</ImportDeckTable>
			{@render pager(tagOut, 'bottom')}
		{/if}
	{:else}
		<div class="mb-4 flex flex-wrap items-end gap-4">
			<div class="mb-2">
				<RadioButtons
					label={m.decks_arkham_build_listing()}
					selectedValue={listing}
					onChange={(v) => filter(() => (listing = v as 'in' | 'removed'))}
					choices={[
						{ value: 'in', label: m.decks_arkham_build_listing_in({ count: inImport.length }) },
						{
							value: 'removed',
							label: m.decks_arkham_build_listing_removed({ count: removedRows.length })
						}
					]}
				/>
			</div>
			<TextInput
				label={m.decks_arkham_build_search()}
				value={search}
				oninput={(v) => filter(() => (search = v))}
				placeholder={m.decks_arkham_build_search_placeholder()}
			/>
			<div class="mb-2">
				<RadioButtons
					label={m.common_sort_label()}
					selectedValue={sort}
					onChange={(v) => filter(() => (sort = v as RowSort))}
					choices={[
						{ value: 'updated', label: m.decks_arkham_build_sort_updated() },
						{ value: 'investigator', label: m.decks_page_sort_investigator() },
						{ value: 'upgrades', label: m.decks_page_sort_upgrades() },
						{ value: 'name', label: m.decks_page_sort_name() }
					]}
				/>
			</div>
			<div class="mb-2 flex items-end gap-2">
				<Button label={m.common_filter_button()} onClick={() => (filtersOpen = true)} />
				{#if activeFacetCount(facets)}
					<span class="text-secondary-600 dark:text-secondary-400 text-sm font-semibold">
						{m.common_filter_active_count({ count: activeFacetCount(facets) })}
					</span>
					<Button
						label={m.common_clear()}
						icon={FaIconType.Clear}
						hideLabel
						onClick={() => filter(() => (facets = emptyFacets()))}
					/>
				{/if}
			</div>
		</div>

		<!-- What to do with the decks listed. -->
		<div class="mb-4 flex flex-wrap items-center gap-3">
			<Checkbox
				label={m.archive_enable_selection()}
				checked={selecting}
				onChange={() => {
					selecting = !selecting;
					selected.clear();
				}}
			/>
			{#if selecting}
				<Checkbox
					label={m.archive_select_all_visible()}
					checked={allOnPageSelected}
					onChange={() => {
						const on = !allOnPageSelected;
						for (const r of pageRows) {
							if (on) selected.add(r.chain.id);
							else selected.delete(r.chain.id);
						}
					}}
				/>
				{#if selected.size}
					<span class="text-primary-500 dark:text-primary-400 text-sm">
						{m.archive_selected_count({ count: selected.size })}
					</span>
					<Button
						label={m.common_clear()}
						icon={FaIconType.Clear}
						onClick={() => selected.clear()}
					/>
				{/if}
				<Button
					label={listing === 'in'
						? m.decks_arkham_build_remove_selected({ count: selected.size })
						: m.decks_arkham_build_put_back_selected({ count: selected.size })}
					icon={listing === 'in' ? FaIconType.Clear : FaIconType.Reset}
					highlighted
					disabled={selected.size === 0}
					onClick={moveSelected}
				/>
			{:else if listing === 'in'}
				{#if outside.length}
					<Button
						label={m.decks_arkham_build_remove_outside({ count: outside.length })}
						icon={FaIconType.Clear}
						onClick={() =>
							setRemoved(
								outside.map((r) => r.chain.id),
								true
							)}
					/>
				{/if}
				{#if narrowed && shown.length}
					<Button
						label={m.decks_arkham_build_remove_shown({ count: shown.length })}
						icon={FaIconType.Clear}
						onClick={() =>
							setRemoved(
								shown.map((r) => r.chain.id),
								true
							)}
					/>
				{/if}
			{:else if shown.length}
				<Button
					label={m.decks_arkham_build_put_back_shown({ count: shown.length })}
					icon={FaIconType.Reset}
					onClick={() =>
						setRemoved(
							shown.map((r) => r.chain.id),
							false
						)}
				/>
			{/if}
		</div>

		{#if shown.length === 0}
			<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
				{listing === 'removed' && removedRows.length === 0
					? m.decks_arkham_build_none_removed()
					: m.decks_arkham_build_none_shown()}
			</p>
		{:else}
			{@render pager(shown, 'top')}
			<ImportDeckTable>
				{#each pageRows as r (r.chain.id)}
					{@const isOut = removed.has(r.chain.id)}
					{#snippet moveButton()}
						<Button
							label={isOut ? m.decks_arkham_build_put_back() : m.decks_arkham_build_remove()}
							icon={isOut ? FaIconType.Reset : FaIconType.Clear}
							hideLabel
							onClick={() => setRemoved([r.chain.id], !isOut)}
						/>
					{/snippet}
					{@render item(r, {
						tick: selecting
							? {
									checked: selected.has(r.chain.id),
									label: m.decks_page_select_deck(),
									onChange: () => toggleSelected(r.chain.id)
								}
							: undefined,
						dimmed: isOut,
						onPress: selecting ? () => toggleSelected(r.chain.id) : undefined,
						action: selecting ? undefined : moveButton
					})}
				{/each}
			</ImportDeckTable>
			{@render pager(shown, 'bottom')}
		{/if}
	{/if}

	<div
		class="border-primary-300 dark:border-primary-600 bg-primary-50/95 dark:bg-primary-900/95 sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-end gap-3 border-t px-3 py-2 text-sm"
	>
		{#if step !== 'review'}
			<span class="text-black dark:text-white"
				>{m.decks_arkham_build_bar_left({ count: leftForReview })}</span
			>
			{#if step === 'upgrades'}
				<Button
					label={m.decks_arkham_build_keep_all()}
					onClick={() => {
						setRemoved(
							groups.unlikelyPlayed.map((r) => r.chain.id),
							false
						);
						nextStep();
					}}
				/>
			{/if}
			<Button
				label={m.decks_arkham_build_continue()}
				icon={FaIconType.RightSingle}
				highlighted
				onClick={nextStep}
			/>
		{:else}
			<span class="text-black dark:text-white">{barText}</span>
			<Button
				label={m.decks_arkham_build_review()}
				icon={FaIconType.Import}
				highlighted
				disabled={plan.add.length + plan.update.length === 0}
				onClick={() => (confirming = true)}
			/>
		{/if}
	</div>
{/if}

{#if filtersOpen}
	<ImportFilterModal
		isOpen
		{facets}
		investigators={fileInvestigators}
		classes={fileClasses}
		kept={fileKept}
		{keptLabel}
		hasProblems={groups.importable.some((r) => r.chain.problem)}
		onApply={(f) => {
			filtersOpen = false;
			filter(() => (facets = f));
		}}
		onClose={() => (filtersOpen = false)}
	/>
{/if}

<ImportConfirmModal
	isOpen={confirming}
	{doc}
	{plan}
	{date}
	onDate={(d) => (date = d)}
	single={inImport.filter((r) => r.chain.upgrades === 0).length}
	problems={inImport.filter((r) => r.chain.problem).length}
	onShowSingle={() => showInImport({ upgraded: new Set(['no']) })}
	onShowProblems={() => showInImport({ legal: new Set(['problem']) })}
	{playerName}
	onConfirm={apply}
	onCancel={() => (confirming = false)}
/>

<ConfirmModal
	isOpen={pendingFile !== null}
	title={m.decks_arkham_build_replace_title()}
	confirmLabel={m.decks_arkham_build_replace_confirm()}
	onConfirm={() => {
		const file = pendingFile;
		pendingFile = null;
		if (file) void readFile(file);
	}}
	onCancel={() => (pendingFile = null)}
>
	{m.decks_arkham_build_replace_body()}
</ConfirmModal>

<ConfirmModal
	isOpen={leaveTo !== null}
	title={m.decks_arkham_build_leave_title()}
	confirmLabel={m.decks_arkham_build_leave_confirm()}
	onConfirm={leave}
	onCancel={() => (leaveTo = null)}
>
	{m.decks_arkham_build_leave_body()}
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

<Modal
	isOpen={introOpen}
	onClose={() => (introOpen = false)}
	title={m.decks_arkham_build_intro_title()}
	maxWidth="lg"
>
	<div class="flex flex-col gap-4 py-2 text-sm text-black dark:text-white">
		<p>{m.decks_arkham_build_intro_body()}</p>
		<p>{m.decks_arkham_build_intro_avoid_unplayed()}</p>
		<p>{m.decks_arkham_build_intro_one_player()}</p>
		<ol class="flex flex-col gap-3">
			{#each steps as s, i (s)}
				<li class="flex gap-3">
					<span
						class="bg-primary-200 dark:bg-primary-700 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
						>{i + 1}</span
					>
					<div>
						<p class="font-semibold">{stepTitle[s]()}</p>
						<p class="text-primary-600 dark:text-primary-300">{stepExplained[s]()}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
	{#snippet footer()}
		<div class="flex justify-end">
			<Button
				label={m.decks_arkham_build_intro_start()}
				icon={FaIconType.RightSingle}
				highlighted
				onClick={() => (introOpen = false)}
			/>
		</div>
	{/snippet}
</Modal>
