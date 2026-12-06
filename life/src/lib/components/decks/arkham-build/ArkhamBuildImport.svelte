<!--
@component
Import decks from an arkham.build data export: read the file, review every deck in it against the
Database, tick the ones to bring in and whose they are, look at the change, then apply it. The import
can be undone until the page is left. Leaving, or reading another file, after changing ticks or
players asks first.
-->
<script lang="ts">
	import { beforeNavigate, goto } from '$app/navigation';
	import { tick, untrack } from 'svelte';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import {
		Button,
		DeckDisplay,
		Dropdown,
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
		canImport,
		emptyFacets,
		planArkhamBuildImport,
		queryRows,
		readArkhamBuildExport,
		reviewArkhamBuildChains,
		type ArkhamBuildChain,
		type ArkhamBuildStorage,
		type FreeDeckImportResult,
		type ImportDate,
		type RowQuery,
		type RowFacets,
		type RowSort
	} from '$lib/database/arkham-build-import';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		allPlayers,
		findPlayer,
		type DatabaseDocument,
		type LocalPlayer
	} from '$lib/database/document';
	import Doc from '$lib/docs/Doc.svelte';
	import ImportConfirmModal from './ImportConfirmModal.svelte';
	import ImportDeckItem from './ImportDeckItem.svelte';
	import ImportFilterModal from './ImportFilterModal.svelte';

	interface Props {
		doc: DatabaseDocument;
		/** New decks go to them unless a row says otherwise. */
		player: LocalPlayer;
	}
	let { doc, player }: Props = $props();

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

	const ticked = new SvelteSet<string>();
	/** Rows given to someone other than `defaultOwner`. */
	const owners = new SvelteMap<string, string>();
	let defaultOwner = $state(untrack(() => player.uid));
	let date = $state<ImportDate>('updated');
	/** Ticks or players were changed since the file was read or imported: leaving would lose them. */
	let edited = $state(false);
	/** A file picked while `edited`, waiting for the visitor to say it may replace the list. */
	let pendingFile = $state.raw<File | null>(null);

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
			ticked.clear();
			owners.clear();
			for (const r of reviewArkhamBuildChains(doc, read.chains))
				if (r.suggested) ticked.add(r.chain.id);
			edited = false;
			filter(() => {});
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
	const players = $derived(allPlayers(doc));
	const playerOptions = $derived(players.map((p) => ({ value: p.uid, label: p.name })));
	const playerName = (uid: string) => findPlayer(doc, uid)?.name ?? uid;
	const ownerOf = (id: string) => owners.get(id) ?? defaultOwner;

	function setOwner(id: string, uid: string) {
		if (uid === defaultOwner) owners.delete(id);
		else owners.set(id, uid);
		edited = true;
	}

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

	// ─── The list ────────────────────────────────────────────────────────────────
	let search = $state('');
	let sort = $state<RowSort>('updated');
	let facets = $state.raw<RowFacets>(emptyFacets());
	let filtersOpen = $state(false);
	let helpOpen = $state(false);
	let pageNo = $state(1);
	/** The ticks as they were when the list was last filtered: a row stays put while it is ticked or
	 *  unticked, even under the Ticked filter. */
	let ticksAtFilter = $state.raw<ReadonlySet<string>>(new Set());
	let listTop = $state<HTMLElement | undefined>();

	const query = $derived<RowQuery>({ search, sort, facets });
	const shown = $derived(queryRows(rows, ticksAtFilter, query));
	const shownImportable = $derived(shown.filter((r) => canImport(r.standing)));
	const shownTicked = $derived(shownImportable.filter((r) => ticked.has(r.chain.id)));
	const fileInvestigators = $derived(
		[...new Set(rows.map((r) => r.chain.investigatorCode))].sort((a, b) =>
			investigatorName(a).localeCompare(investigatorName(b))
		)
	);
	const fileClasses = $derived([...new Set(rows.map((r) => r.chain.cls))].sort());
	const fileKept = $derived(
		(['arkhamdb', 'account', 'browser'] as const).filter((k) =>
			rows.some((r) => r.chain.storage === k)
		)
	);
	const pageCount = $derived(Math.max(1, Math.ceil(shown.length / DECK_PAGE_SIZE)));
	const pageRows = $derived(shown.slice((pageNo - 1) * DECK_PAGE_SIZE, pageNo * DECK_PAGE_SIZE));

	/** Change a filter and go back to the first page. */
	function filter(apply: () => void) {
		apply();
		ticksAtFilter = new Set(ticked);
		pageNo = 1;
	}

	async function toListTop() {
		await tick();
		listTop?.scrollIntoView({ block: 'start' });
	}

	function goToPage(p: number) {
		pageNo = p;
		void toListTop();
	}

	function toggle(id: string) {
		if (ticked.has(id)) ticked.delete(id);
		else ticked.add(id);
		edited = true;
	}

	function tickAll(on: boolean) {
		for (const r of shownImportable) {
			if (on) ticked.add(r.chain.id);
			else ticked.delete(r.chain.id);
		}
		edited = true;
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
	const plan = $derived(planArkhamBuildImport(rows, ticked, ownerOf, date, Date.now()));
	const tickedRows = $derived(rows.filter((r) => ticked.has(r.chain.id) && canImport(r.standing)));
	const barText = $derived(
		[
			plan.add.length ? m.decks_arkham_build_bar_add({ count: plan.add.length }) : null,
			plan.update.length ? m.decks_arkham_build_bar_update({ count: plan.update.length }) : null
		]
			.filter(Boolean)
			.join(', ') || m.decks_arkham_build_bar_none()
	);
	let confirming = $state(false);

	/** From the confirm dialog: the ticked decks it warns about, in the list. */
	function showTicked(patch: Partial<RowFacets>) {
		confirming = false;
		filter(() => {
			search = '';
			facets = { ...emptyFacets(), ticked: new Set(['yes']), ...patch };
		});
		void toListTop();
	}

	interface Done {
		result: FreeDeckImportResult;
		added: { uid: string; count: number }[];
		updated: number;
		/** The ticks and players chosen for it, given back by an undo. */
		ticks: string[];
		owners: [string, string][];
	}
	let result = $state.raw<Done | null>(null);

	async function apply() {
		confirming = false;
		const final = planArkhamBuildImport(rows, ticked, ownerOf, date, Date.now());
		const res = databaseStore.importFreeDecks(final);
		if (!res) return;
		const counts = new Map<string, number>();
		for (const a of final.add) counts.set(a.ownerUid, (counts.get(a.ownerUid) ?? 0) + 1);
		result = {
			result: res,
			added: [...counts].map(([uid, count]) => ({ uid, count })),
			updated: res.replaced.length,
			ticks: [...ticked],
			owners: [...owners]
		};
		ticked.clear();
		edited = false;
		ticksAtFilter = new Set();
		// The result and its Undo are at the top of the page.
		await tick();
		window.scrollTo({ top: 0 });
	}

	function undo() {
		if (!result) return;
		const done = result;
		databaseStore.undoFreeDeckImport(done.result);
		result = null;
		ticked.clear();
		for (const id of done.ticks) ticked.add(id);
		owners.clear();
		for (const [id, uid] of done.owners) owners.set(id, uid);
		edited = true;
		ticksAtFilter = new Set(ticked);
		toast.success(m.decks_arkham_build_undone());
	}
</script>

{#if result}
	<section
		class="border-primary-300 dark:border-primary-600 mx-auto mb-6 flex max-w-2xl flex-col gap-3 rounded border bg-white/50 p-4 text-sm text-black dark:bg-black/30 dark:text-white"
	>
		<p class="font-semibold">{m.decks_arkham_build_done()}</p>
		<ul class="flex list-disc flex-col gap-1 pl-5">
			{#each result.added as a (a.uid)}
				<li>{m.decks_arkham_build_done_added({ count: a.count, player: playerName(a.uid) })}</li>
			{/each}
			{#if result.updated}<li>
					{m.decks_arkham_build_done_updated({ count: result.updated })}
				</li>{/if}
		</ul>
		<div class="flex flex-wrap gap-2">
			{#each result.added as a (a.uid)}
				<Button
					label={m.decks_arkham_build_open_decks({ player: playerName(a.uid) })}
					highlighted
					onClick={`/decks/${a.uid}`}
				/>
			{/each}
			<Button label={m.decks_arkham_build_undo()} icon={FaIconType.Reset} danger onClick={undo} />
		</div>
		<p class="text-primary-600 dark:text-primary-300 text-xs">{m.decks_arkham_build_undo_help()}</p>
	</section>
{/if}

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
			onClick={() => (helpOpen = true)}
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

	{#if players.length > 1}
		<div class="mb-4 w-64">
			<Dropdown
				label={m.decks_arkham_build_player()}
				value={defaultOwner}
				options={playerOptions}
				onchange={(v) => {
					defaultOwner = v;
					edited = true;
				}}
			/>
		</div>
	{/if}

	<div class="mb-4 flex flex-wrap items-end gap-4">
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

	<div bind:this={listTop} class="mb-3 flex scroll-mt-16 flex-wrap gap-2">
		<Button
			label={m.decks_arkham_build_tick_shown({ count: shownImportable.length })}
			icon={FaIconType.CheckBoxChecked}
			disabled={shownImportable.length === 0}
			onClick={() => tickAll(true)}
		/>
		<Button
			label={m.decks_arkham_build_untick_shown({ count: shownTicked.length })}
			icon={FaIconType.CheckBox}
			disabled={shownTicked.length === 0}
			onClick={() => tickAll(false)}
		/>
	</div>

	{#if shown.length === 0}
		<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
			{m.decks_arkham_build_none_shown()}
		</p>
	{:else}
		{#if pageCount > 1}
			<div class="mb-4 flex justify-center">
				<Pagination page={pageNo} {pageCount} onChange={goToPage} />
			</div>
		{/if}
		<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
			{#each pageRows as r (r.chain.id)}
				<ImportDeckItem
					row={r}
					ticked={ticked.has(r.chain.id)}
					onToggle={() => toggle(r.chain.id)}
					kept={keptLabel[r.chain.storage]}
					problem={problemLabel(r.chain.problem)}
					playerOptions={players.length > 1 ? playerOptions : []}
					owner={ownerOf(r.chain.id)}
					onOwner={(uid) => setOwner(r.chain.id, uid)}
					{playerName}
					onView={() => view(r.chain)}
				/>
			{/each}
		</div>
		{#if pageCount > 1}
			<div class="mt-6 flex justify-center">
				<Pagination page={pageNo} {pageCount} onChange={goToPage} />
			</div>
		{/if}
	{/if}

	<div
		class="border-primary-300 dark:border-primary-600 bg-primary-50/95 dark:bg-primary-900/95 sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-end gap-3 border-t px-3 py-2 text-sm"
	>
		<span class="text-black dark:text-white">{barText}</span>
		<Button
			label={m.decks_arkham_build_review()}
			icon={FaIconType.Import}
			highlighted
			disabled={plan.add.length + plan.update.length === 0}
			onClick={() => (confirming = true)}
		/>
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
		hasProblems={rows.some((r) => r.chain.problem)}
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
	single={tickedRows.filter((r) => r.chain.upgrades === 0).length}
	problems={tickedRows.filter((r) => r.chain.problem).length}
	onShowSingle={() => showTicked({ upgraded: new Set(['no']) })}
	onShowProblems={() => showTicked({ legal: new Set(['problem']) })}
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
	{m.decks_arkham_build_lose_choices()}
</ConfirmModal>

<ConfirmModal
	isOpen={leaveTo !== null}
	title={m.decks_arkham_build_leave_title()}
	confirmLabel={m.decks_arkham_build_leave_confirm()}
	onConfirm={leave}
	onCancel={() => (leaveTo = null)}
>
	{m.decks_arkham_build_lose_choices()}
</ConfirmModal>

<Modal
	isOpen={helpOpen}
	onClose={() => (helpOpen = false)}
	title={m.decks_arkham_build_help()}
	maxWidth="lg"
>
	<Doc path="decks/arkham-build" />
</Modal>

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
