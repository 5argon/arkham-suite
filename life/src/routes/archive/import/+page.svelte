<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		BackButton,
		Button,
		FaIconType,
		FaIcon,
		HelpParagraph,
		MarginFull,
		PageLead,
		SectionSeparator,
		UserDisplay,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import {
		readCampaignShare,
		remapRecord,
		withWholeEpics,
		type ParticipantMapping
	} from '$lib/database/campaign-share';
	import { cardByCode } from '$lib/card-data';
	import { databaseStore } from '$lib/database/database.svelte';
	import { Chip } from '$lib/components/profile/_primitives';
	import {
		freeDeckMatches,
		hasFreeDeckMatch,
		type FreeDeckMatches
	} from '$lib/database/deck-identity';
	import {
		isStandaloneRecord,
		pastGuests,
		type CampaignParticipant,
		type CampaignRecord,
		type DatabaseDocument,
		type EpicRecord
	} from '$lib/database/document';
	import { errorMessage } from '$lib/database/error-message';
	import { readDataFile } from '$lib/database/file-format';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';
	import ImportPlayerPickModal from '$lib/components/archive/import/ImportPlayerPickModal.svelte';
	import ImportTargetButton from '$lib/components/archive/import/ImportTargetButton.svelte';
	import ShareImportRecord from '$lib/components/archive/import/ShareImportRecord.svelte';
	import {
		changedIn,
		filePlayers,
		importTarget,
		pickForAll,
		pickForOne,
		recordMapping,
		type OwnPicks
	} from '$lib/components/archive/import/share-import';
	import AttachDetachedDecksModal from '$lib/components/archive/AttachDetachedDecksModal.svelte';

	const toast = getToastContext();

	/** The list the visitor came from, and goes back to. */
	const fromStandalone = $derived(page.url.searchParams.get('from') === 'standalone');
	const backHref = $derived(fromStandalone ? '/archive/standalone' : '/archive');

	let error = $state<string | null>(null);
	let busy = $state(false);
	/** The file read, its records under fresh ids, and their Epic Campaigns. */
	let file = $state.raw<{ name: string; records: CampaignRecord[]; epics: EpicRecord[] } | null>(
		null
	);
	let ticked = $state(new Set<string>());
	/** Where each player of the file goes, in every record. */
	let overview = $state<ParticipantMapping>({});
	/** Per record: its own picks, over the overview's. */
	let own = $state<OwnPicks>({});

	async function read(picked: File) {
		error = null;
		busy = true;
		try {
			const { records, epics } = readCampaignShare(await readDataFile(picked));
			file = { name: picked.name, records, epics };
			ticked = new Set(records.map((r) => r.id));
			overview = {};
			own = {};
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	/** Tick or untick a record, and the rest of its Epic Campaign with it. */
	function toggle(id: string) {
		const next = new Set(ticked);
		const on = !next.has(id);
		for (const x of withWholeEpics(file?.epics, [id])) {
			if (on) next.add(x);
			else next.delete(x);
		}
		ticked = next;
	}

	/** Where a record stands in its Epic Campaign. */
	function epicPlace(id: string): { n: number; count: number } | undefined {
		const epic = file?.epics.find((e) => e.campaignIds.includes(id));
		return epic && { n: epic.campaignIds.indexOf(id) + 1, count: epic.campaignIds.length };
	}

	const players = $derived(file ? filePlayers(file.records) : []);

	/** The player being picked for, and in which record (null: the overview). */
	let picking = $state<{ from: CampaignParticipant; recordId: string | null } | null>(null);
	const pickingCurrent = $derived(
		picking
			? ((picking.recordId ? recordMapping(overview, own[picking.recordId]) : overview)[
					picking.from.playerCode
				] ?? picking.from.playerCode)
			: null
	);
	function picked(toCode: string) {
		if (!picking) return;
		if (picking.recordId)
			own = pickForOne(overview, own, picking.recordId, picking.from.playerCode, toCode);
		else ({ overview, own } = pickForAll(overview, own, picking.from.playerCode, toCode));
		picking = null;
	}

	const campaignCount = $derived(file?.records.filter((r) => !isStandaloneRecord(r)).length ?? 0);
	const standaloneCount = $derived((file?.records.length ?? 0) - campaignCount);
	const foundLabel = $derived.by(() => {
		const parts = [
			campaignCount ? m.archive_import_found_campaigns({ count: campaignCount }) : '',
			standaloneCount ? m.archive_import_found_standalones({ count: standaloneCount }) : ''
		].filter(Boolean);
		return parts.length === 2 ? m.archive_import_found_and({ a: parts[0], b: parts[1] }) : parts[0];
	});

	/** Ticked records as they will be stored, while their decks may replace free decks. */
	let pending = $state.raw<{ records: CampaignRecord[]; matches: FreeDeckMatches[] } | null>(null);

	function startImport(doc: DatabaseDocument) {
		if (!file) return;
		const records = file.records
			.filter((r) => ticked.has(r.id))
			.map((r) => remapRecord(doc, r, recordMapping(overview, own[r.id])));
		const matches = freeDeckMatches(
			doc,
			records.flatMap((r) =>
				r.decks.map((d) => ({
					investigator: d.investigator,
					versions: d.versions
				}))
			)
		);
		if (hasFreeDeckMatch(matches)) pending = { records, matches };
		else finish(records, new Set());
	}

	function finish(records: CampaignRecord[], replaced: Set<string>) {
		pending = null;
		try {
			const counts = databaseStore.importSharedRecords(records, [...replaced], file?.epics);
			if (!counts) return;
			const parts = [
				counts.campaigns ? m.archive_imported_campaigns({ count: counts.campaigns }) : '',
				counts.standalones ? m.archive_imported_standalones({ count: counts.standalones }) : ''
			];
			toast.success(parts.filter(Boolean).join(' '));
			// Back to the list they came from, unless nothing of its kind came in.
			const toStandalone = fromStandalone ? counts.standalones > 0 : counts.campaigns === 0;
			void goto(toStandalone ? '/archive/standalone' : '/archive');
		} catch (err) {
			error = errorMessage(err);
		}
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.archive_import_title() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick={backHref} />
	</div>

	<PageLead title={m.archive_import_title()} description={m.archive_import_description()} />

	<DatabaseGate>
		{#snippet children(doc)}
			{#if !file}
				<SectionCard title={m.archive_import_shared_title()}>
					<div>
						<FilePickerButton
							label={m.archive_import_choose_file()}
							accept=".ahlifecam,application/gzip"
							disabled={busy}
							onFile={read}
						/>
					</div>
					{#if error}
						<ErrorNotice class="mt-3">{error}</ErrorNotice>
					{/if}
				</SectionCard>
			{:else}
				{@const guests = pastGuests(doc)}
				<div class="mb-4 flex flex-wrap items-center gap-3">
					<p class="text-primary-700 dark:text-primary-200 text-sm">
						{m.archive_import_found({ file: file.name, what: foundLabel })}
					</p>
					<div class="ml-auto">
						<FilePickerButton
							label={m.archive_import_another_file()}
							accept=".ahlifecam,application/gzip"
							disabled={busy}
							onFile={read}
						/>
					</div>
				</div>
				{#if error}
					<ErrorNotice class="my-3">{error}</ErrorNotice>
				{/if}

				<SectionSeparator title={m.archive_import_overview()} />
				<HelpParagraph>{m.archive_import_players_help()}</HelpParagraph>
				<div class="mb-6 flex flex-col gap-2">
					{#each players as p (p.playerCode)}
						{@const changed = changedIn(own, p.playerCode)}
						<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
							<div class="flex min-w-0 flex-1 basis-56 flex-col">
								<UserDisplay
									username={p.name}
									card={cardByCode(p.iconCardCode) ?? null}
									size="sm"
								/>
								<span class="text-primary-500 dark:text-primary-400 pl-9.5 text-xs">
									<span class="font-mono">{p.playerCode}</span> · {m.archive_import_player_plays({
										count: p.plays
									})} · {m.archive_import_player_decks({ count: p.decks })}
								</span>
								{#if changed}
									<span class="pl-9.5">
										<Chip
											class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100"
										>
											{m.archive_import_changed_in({ count: changed })}
										</Chip>
									</span>
								{/if}
							</div>
							<span
								class="text-primary-500 dark:text-primary-400 hidden sm:inline"
								aria-hidden="true"
							>
								<FaIcon icon={FaIconType.RightSingle} />
							</span>
							<ImportTargetButton
								target={importTarget(doc, guests, p, overview[p.playerCode] ?? p.playerCode)}
								label={m.archive_import_goes_to({ name: p.name })}
								onclick={() => (picking = { from: p, recordId: null })}
							/>
						</div>
					{/each}
				</div>

				<SectionSeparator title={m.archive_import_records()} />
				<div class="my-4 flex flex-col gap-4">
					{#each file.records as record (record.id)}
						<ShareImportRecord
							{doc}
							{record}
							{guests}
							epic={epicPlace(record.id)}
							ticked={ticked.has(record.id)}
							onToggle={() => toggle(record.id)}
							mapping={recordMapping(overview, own[record.id])}
							own={own[record.id] ?? {}}
							onPick={(from) => (picking = { from, recordId: record.id })}
							onFollowOverview={() => {
								const next = { ...own };
								delete next[record.id];
								own = next;
							}}
						/>
					{/each}
				</div>

				<div class="flex justify-end">
					<Button
						label={m.archive_import_confirm({ count: ticked.size })}
						icon={FaIconType.Import}
						highlighted
						disabled={ticked.size === 0}
						onClick={() => startImport(doc)}
					/>
				</div>
			{/if}
		{/snippet}
	</DatabaseGate>

	{#if databaseStore.doc}
		<ImportPlayerPickModal
			doc={databaseStore.doc}
			guests={pastGuests(databaseStore.doc)}
			from={picking?.from ?? null}
			current={pickingCurrent}
			onPick={picked}
			onClose={() => (picking = null)}
		/>
	{/if}

	{#if pending}
		<AttachDetachedDecksModal
			matches={pending.matches}
			confirmLabel={m.archive_attach_import()}
			into="file"
			onConfirm={(replaced) => pending && finish(pending.records, replaced)}
			onCancel={() => (pending = null)}
		/>
	{/if}
</MarginFull>
