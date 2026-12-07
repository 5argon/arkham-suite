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
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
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
		canAddAnyway,
		emptyFacets,
		importSteps,
		planArkhamBuildImport,
		queryRows,
		readArkhamBuildExport,
		reviewArkhamBuildChains,
		type ArkhamBuildChain,
		type ArkhamBuildStorage,
		type FreeDeckImportResult,
		type ImportDate,
		type ReviewRow,
		type RowQuery,
		type RowFacets,
		type RowSort
	} from '$lib/database/arkham-build-import';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findPlayer, type DatabaseDocument, type LocalPlayer } from '$lib/database/document';
	import ImportConfirmModal from './ImportConfirmModal.svelte';
	import ImportDeckItem from './ImportDeckItem.svelte';
	import ImportFilterModal from './ImportFilterModal.svelte';

	interface Props {
		doc: DatabaseDocument;
		/** Every new deck goes to them. */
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
			upgradesVisited = false;
			tagChoices.clear();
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
		...(groups.neverUpgraded.length ? (['upgrades'] as const) : []),
		...(groups.importable.some((r) => r.chain.tags.length) ? (['tags'] as const) : []),
		'review'
	]);
	const stepTitle: Record<Step, () => string> = {
		archive: m.decks_arkham_build_step_archive,
		upgrades: m.decks_arkham_build_step_upgrades,
		tags: m.decks_arkham_build_step_tags,
		review: m.decks_arkham_build_step_review
	};
	const playerName = (playerCode: string) => findPlayer(doc, playerCode)?.name ?? playerCode;

	/** Into the never-upgraded step: the first time, every one of them comes out. */
	let upgradesVisited = false;
	function goTo(next: Step) {
		// The tag choices take decks out when the step is left, and give them back when it opens again.
		if (step === 'tags' && next !== 'tags') {
			tagApplied = tagOut.map((r) => r.chain.id);
			setRemoved(tagApplied, true);
		} else if (next === 'tags' && step !== 'tags') {
			setRemoved(tagApplied, false);
			tagApplied = [];
		}
		if (next === 'upgrades' && !upgradesVisited) {
			upgradesVisited = true;
			for (const r of groups.neverUpgraded) removed.add(r.chain.id);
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
				else if (canAddAnyway(r.standing, player.playerCode)) addAnyway.add(id);
			} else if (out) removed.add(id);
			else removed.delete(id);
		}
		edited = true;
	}

	// ─── The tags step ───────────────────────────────────────────────────────────
	type TagChoice = 'keep' | 'remove';
	/** Stands for the decks without tags among the tags. */
	const NO_TAG = '';
	const tagChoices = new SvelteMap<string, TagChoice>();
	/** What the tag choices took out when the step was last left. */
	let tagApplied: string[] = [];

	const hasTag = (r: ReviewRow, tag: string) =>
		tag === NO_TAG ? r.chain.tags.length === 0 : r.chain.tags.includes(tag);

	/** The decks in the import the tag choices take out: any with a removed tag, and, once a tag is
	 *  kept, any without a kept one. */
	const tagOut = $derived.by(() => {
		const keeps = [...tagChoices].filter(([, c]) => c === 'keep').map(([t]) => t);
		const removes = [...tagChoices].filter(([, c]) => c === 'remove').map(([t]) => t);
		return inImport.filter(
			(r) =>
				removes.some((t) => hasTag(r, t)) || (keeps.length > 0 && !keeps.some((t) => hasTag(r, t)))
		);
	});
	/** Each tag of the decks in the import, with how many have it, most first. */
	const tagCounts = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const r of inImport)
			for (const t of r.chain.tags.length ? r.chain.tags : [NO_TAG])
				counts.set(t, (counts.get(t) ?? 0) + 1);
		return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
	});

	function setTag(tag: string, choice: TagChoice) {
		if (tagChoices.get(tag) === choice) tagChoices.delete(tag);
		else tagChoices.set(tag, choice);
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
	const archiveOut = $derived(groups.inArchive.length - addAnyway.size + groups.nothingNew.length);
	const neverUpgradedOut = $derived(
		groups.neverUpgraded.filter((r) => removed.has(r.chain.id)).length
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
		planArkhamBuildImport(rows, removed, player.playerCode, date, Date.now(), addAnyway)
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

	interface Done {
		result: FreeDeckImportResult;
		added: number;
		updated: number;
		/** The decks removed and added anyway for it, given back by an undo. */
		removed: string[];
		anyway: string[];
	}
	let result = $state.raw<Done | null>(null);

	async function apply() {
		confirming = false;
		const final = planArkhamBuildImport(
			rows,
			removed,
			player.playerCode,
			date,
			Date.now(),
			addAnyway
		);
		const res = databaseStore.importFreeDecks(final);
		if (!res) return;
		result = {
			result: res,
			added: final.add.length,
			updated: res.replaced.length,
			removed: [...removed],
			anyway: [...addAnyway]
		};
		edited = false;
		selected.clear();
		// The result and its Undo are at the top of the page.
		await tick();
		window.scrollTo({ top: 0 });
	}

	function undo() {
		if (!result) return;
		const done = result;
		databaseStore.undoFreeDeckImport(done.result);
		result = null;
		removed.clear();
		for (const id of done.removed) removed.add(id);
		addAnyway.clear();
		for (const id of done.anyway) addAnyway.add(id);
		edited = true;
		step = 'review';
		toast.success(m.decks_arkham_build_undone());
	}
</script>

{#snippet item(
	r: ReviewRow,
	opts: { outlined?: boolean; dimmed?: boolean; onPress?: () => void; action?: Snippet }
)}
	<ImportDeckItem
		row={r}
		kept={keptLabel[r.chain.storage]}
		problem={problemLabel(r.chain.problem)}
		{playerName}
		onView={() => view(r.chain)}
		outlined={opts.outlined}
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

{#if result}
	<section
		class="border-primary-300 dark:border-primary-600 mx-auto mb-6 flex max-w-2xl flex-col gap-3 rounded border bg-white/50 p-4 text-sm text-black dark:bg-black/30 dark:text-white"
	>
		<p class="font-semibold">{m.decks_arkham_build_done()}</p>
		<ul class="flex list-disc flex-col gap-1 pl-5">
			{#if result.added}<li>
					{m.decks_arkham_build_done_added({ count: result.added, player: player.name })}
				</li>{/if}
			{#if result.updated}<li>
					{m.decks_arkham_build_done_updated({ count: result.updated })}
				</li>{/if}
		</ul>
		<div class="flex flex-wrap gap-2">
			<Button
				label={m.decks_arkham_build_open_decks({ player: player.name })}
				highlighted
				onClick={`/decks/${player.playerCode}`}
			/>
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
		<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
			{#each pageOf(archiveShown) as r (r.chain.id)}
				{@const can = canAddAnyway(r.standing, player.playerCode)}
				{@const on = addAnyway.has(r.chain.id)}
				{#snippet anywayButton()}
					{#if can}
						<Button
							label={on ? m.decks_arkham_build_adding_anyway() : m.decks_arkham_build_add_anyway()}
							icon={on ? FaIconType.CheckBoxChecked : FaIconType.CheckBox}
							highlighted={on}
							onClick={() => setRemoved([r.chain.id], on)}
						/>
					{:else}
						<span>{m.decks_arkham_build_already_theirs({ player: player.name })}</span>
					{/if}
				{/snippet}
				{@render item(r, {
					outlined: on,
					dimmed: !on,
					onPress: can ? () => setRemoved([r.chain.id], on) : undefined,
					action: r.standing.kind === 'recorded' ? anywayButton : undefined
				})}
			{/each}
		</div>
		{@render pager(archiveShown, 'bottom')}
	{:else if step === 'upgrades'}
		<div class="mb-4 flex max-w-3xl flex-col gap-2 text-sm text-black dark:text-white">
			<p>{m.decks_arkham_build_upgrades_body({ count: groups.neverUpgraded.length })}</p>
		</div>
		{@render pager(groups.neverUpgraded, 'top')}
		<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
			{#each pageOf(groups.neverUpgraded) as r (r.chain.id)}
				{@const keep = !removed.has(r.chain.id)}
				{#snippet keepButton()}
					<Button
						label={keep ? m.decks_arkham_build_kept() : m.decks_arkham_build_keep()}
						icon={keep ? FaIconType.CheckBoxChecked : FaIconType.CheckBox}
						highlighted={keep}
						onClick={() => setRemoved([r.chain.id], keep)}
					/>
				{/snippet}
				{@render item(r, {
					outlined: keep,
					dimmed: !keep,
					onPress: () => setRemoved([r.chain.id], keep),
					action: keepButton
				})}
			{/each}
		</div>
		{@render pager(groups.neverUpgraded, 'bottom')}
	{:else if step === 'tags'}
		<div class="mb-4 flex max-w-3xl flex-col gap-2 text-sm text-black dark:text-white">
			<p>{m.decks_arkham_build_tags_body()}</p>
		</div>
		<div class="mb-6 grid grid-cols-1 gap-x-6 gap-y-2 lg:grid-cols-2">
			{#each tagCounts as [tag, count] (tag)}
				{@const choice = tagChoices.get(tag)}
				<div
					class="border-primary-200 dark:border-primary-700 flex items-center gap-2 border-b pb-2"
				>
					<span
						title={tag || undefined}
						class="min-w-0 flex-1 truncate text-sm text-black dark:text-white {tag ? '' : 'italic'}"
					>
						{tag || m.decks_arkham_build_tag_none()}
					</span>
					<span class="text-primary-500 dark:text-primary-400 text-xs tabular-nums">{count}</span>
					<Button
						label={m.decks_arkham_build_tag_keep()}
						highlighted={choice === 'keep'}
						onClick={() => setTag(tag, 'keep')}
					/>
					<Button
						label={m.decks_arkham_build_tag_remove()}
						highlighted={choice === 'remove'}
						onClick={() => setTag(tag, 'remove')}
					/>
				</div>
			{/each}
		</div>
		{#if tagOut.length}
			<p class="text-primary-700 dark:text-primary-200 mb-3 text-sm font-semibold">
				{m.decks_arkham_build_tags_out({ count: tagOut.length })}
			</p>
			{@render pager(tagOut, 'top')}
			<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
				{#each pageOf(tagOut) as r (r.chain.id)}
					{@render item(r, { dimmed: true })}
				{/each}
			</div>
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
			<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
				{#each pageRows as r (r.chain.id)}
					{@const isOut = removed.has(r.chain.id)}
					{#snippet moveButton()}
						<Button
							label={isOut ? m.decks_arkham_build_put_back() : m.decks_arkham_build_remove()}
							icon={isOut ? FaIconType.Reset : FaIconType.Clear}
							onClick={() => setRemoved([r.chain.id], !isOut)}
						/>
					{/snippet}
					{@render item(r, {
						outlined: selecting && selected.has(r.chain.id),
						dimmed: isOut,
						onPress: selecting ? () => toggleSelected(r.chain.id) : undefined,
						action: selecting ? undefined : moveButton
					})}
				{/each}
			</div>
			{@render pager(shown, 'bottom')}
		{/if}
	{/if}

	<div
		class="border-primary-300 dark:border-primary-600 bg-primary-50/95 dark:bg-primary-900/95 sticky bottom-0 z-10 mt-4 flex flex-wrap items-center justify-end gap-3 border-t px-3 py-2 text-sm"
	>
		{#if step === 'archive'}
			<span class="text-black dark:text-white">
				{[
					m.decks_arkham_build_bar_stay_out({ count: archiveOut }),
					addAnyway.size ? m.decks_arkham_build_bar_anyway({ count: addAnyway.size }) : null
				]
					.filter(Boolean)
					.join(', ')}
			</span>
			<Button
				label={m.decks_arkham_build_continue()}
				icon={FaIconType.RightSingle}
				highlighted
				onClick={nextStep}
			/>
		{:else if step === 'tags'}
			<span class="text-black dark:text-white">
				{m.decks_arkham_build_bar_tags({ count: tagOut.length })}
			</span>
			<Button
				label={m.decks_arkham_build_continue()}
				icon={FaIconType.RightSingle}
				highlighted
				onClick={nextStep}
			/>
		{:else if step === 'upgrades'}
			<span class="text-black dark:text-white">
				{m.decks_arkham_build_bar_never_upgraded({
					out: neverUpgradedOut,
					kept: groups.neverUpgraded.length - neverUpgradedOut
				})}
			</span>
			<Button
				label={m.decks_arkham_build_keep_all()}
				onClick={() => {
					setRemoved(
						groups.neverUpgraded.map((r) => r.chain.id),
						false
					);
					nextStep();
				}}
			/>
			<Button
				label={neverUpgradedOut
					? m.decks_arkham_build_remove_and_continue({ count: neverUpgradedOut })
					: m.decks_arkham_build_continue()}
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
	maxWidth="sm"
>
	<div class="flex flex-col gap-3 py-2 text-sm text-black dark:text-white">
		<p>{m.decks_arkham_build_intro_body()}</p>
		<ol class="list-decimal pl-5">
			{#each steps as s (s)}
				<li>{stepTitle[s]()}</li>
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
