<script lang="ts">
	import { afterNavigate, beforeNavigate, goto, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import {
		BackButton,
		Button,
		FaIconType,
		MarginFull,
		Modal,
		Tabs,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import type { Campaign } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import CampaignEditHeader from '$lib/components/archive/CampaignEditHeader.svelte';
	import { enteredFromList } from '$lib/components/archive/list-navigation';
	import CampaignSelector from '$lib/components/archive/CampaignSelector.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import SnapshotHistoryModal from '$lib/components/archive/SnapshotHistoryModal.svelte';
	import ArchiveEditor, { type EditorTab } from '$lib/components/archive/edit/ArchiveEditor.svelte';
	import { downloadCampaignShare } from '$lib/database/campaign-share';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findRecord, isStandaloneRecord } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import { mlaRound, mlaSeasonShort } from '$lib/campaign/mla/mla-rounds';
	import { majorLeagueArkham } from '$lib/features';
	import { listSnapshotsFor, type SnapshotMeta } from '$lib/database/snapshots';

	const toast = getToastContext();

	const id = $derived(page.url.searchParams.get('id') ?? '');
	const record = $derived(databaseStore.doc ? findRecord(databaseStore.doc, id) : undefined);
	/** An MLA run's header names its season, round and scenario in place of "Standalone". */
	const mlaHeader = $derived.by(() => {
		const mla =
			majorLeagueArkham && record && isStandaloneRecord(record) ? record.majorLeagueArkham : null;
		const round = mla ? mlaRound(mla.season, mla.match) : null;
		return mla && round
			? m.archive_mla_header({
					badge: m.archive_mla_badge({ season: mlaSeasonShort(mla.season) }),
					round: round.name,
					scenario: round.scenarioName
				})
			: null;
	});
	const isStandalone = $derived(!!record && isStandaloneRecord(record));
	const deleteLabel = $derived(isStandalone ? m.archive_delete_standalone() : m.archive_delete());
	/** Bumped when the record is replaced, to re-seed the editor. */
	let seed = $state(0);

	const snapshot = () => databaseStore.snapshotRecord(id);

	onMount(() => {
		if (page.url.searchParams.get('created') === '1') {
			toast.success(isStandalone ? m.archive_created_standalone() : m.archive_created());
			const url = new URL(page.url.href);
			url.searchParams.delete('created');
			replaceState(url, {});
		}
		// Hiding the tab is the last reliable async point before it may be closed.
		const onHide = () => {
			if (document.visibilityState === 'hidden') void snapshot();
		};
		document.addEventListener('visibilitychange', onHide);
		return () => document.removeEventListener('visibilitychange', onHide);
	});
	beforeNavigate(() => void snapshot());

	// Back goes through history like the browser's back button when the list is right behind,
	// otherwise it opens the list fresh.
	let fromList = false;
	afterNavigate((navigation) => {
		fromList = enteredFromList(navigation);
	});
	function leave(list = isStandalone ? '/archive/standalone' : '/archive') {
		if (fromList) history.back();
		else goto(list);
	}

	// ─── Tabs ────────────────────────────────────────────────────────────────────
	/** A campaign with no campaign picked, or one whose campaign log campaign-data doesn't have, has no
	 *  log to edit: only who played and with what. */
	const unspecified = $derived(
		(!isStandalone && !record?.campaignCode) || !loadCampaignLog(record?.campaignCode)
	);
	const tabs = $derived<{ key: EditorTab; label: string }[]>([
		{ key: 'general', label: m.archive_tab_general() },
		{ key: 'decks', label: m.archive_tab_players_and_decks() },
		...(unspecified
			? []
			: !isStandalone && record?.endingOnly
				? [
						{ key: 'ending' as const, label: m.archive_tab_ending() },
						{ key: 'achievements' as const, label: m.archive_tab_achievements() }
					]
				: [
						{ key: 'logs' as const, label: m.archive_tab_logs() },
						...(isStandalone
							? []
							: [{ key: 'achievements' as const, label: m.archive_tab_achievements() }]),
						{ key: 'extra' as const, label: m.archive_tab_extra() }
					])
	]);
	let activeTab = $state<EditorTab>('general');
	const activeIndex = $derived(
		Math.max(
			0,
			tabs.findIndex((t) => t.key === activeTab)
		)
	);
	/** The tab shown: the chosen one, or General when the record no longer has it. */
	const shownTab = $derived(tabs[activeIndex].key);

	const headerName = $derived(
		isStandalone
			? record?.title || m.archive_standalone()
			: record?.campaignCode
				? campaignName(record.campaignCode)
				: m.archive_campaign_unspecified()
	);

	// ─── Changing the campaign and restoring snapshot first, so autosave history can undo them ──
	let changeCampaignOpen = $state(false);
	let pendingCampaign = $state<Campaign | null | undefined>(undefined);
	async function changeCampaign() {
		const code = pendingCampaign;
		pendingCampaign = undefined;
		if (code === undefined) return;
		await snapshot();
		databaseStore.changeCampaignCode(id, code ?? '');
		seed++;
	}

	let historyOpen = $state(false);
	let snapshots = $state<SnapshotMeta[]>([]);
	let restoreId = $state<string | null>(null);
	async function openHistory() {
		snapshots = await listSnapshotsFor(id);
		historyOpen = true;
	}
	async function restore() {
		const id = restoreId;
		restoreId = null;
		if (!id) return;
		await snapshot();
		if (await databaseStore.restoreRecordSnapshot(id)) seed++;
	}

	let confirmDeleteOpen = $state(false);
	/** Set while leaving after a delete, so the "not found" line does not show on the way out. */
	let deleted = $state(false);
	async function deleteRecord() {
		confirmDeleteOpen = false;
		// Read before the record is gone.
		const list = isStandalone ? '/archive/standalone' : '/archive';
		deleted = true;
		databaseStore.removeRecord(id);
		await databaseStore.persistNow();
		leave(list);
	}

	async function exportRecord() {
		if (!databaseStore.doc) return;
		const saved = await downloadCampaignShare(databaseStore.doc, [id]);
		if (saved)
			toast.success(isStandalone ? m.archive_export_done_standalone() : m.archive_export_done());
	}
</script>

<svelte:head>
	<title
		>{isStandalone ? m.archive_edit_page_title_standalone() : m.archive_edit_page_title()}</title
	>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick={() => leave()} />
	</div>

	<DatabaseGate>
		{#if record}
			{#snippet actions()}
				<Button
					label={m.archive_export_campaign()}
					icon={FaIconType.Export}
					hideLabel
					onClick={exportRecord}
				/>
				<Button
					label={m.archive_history_button()}
					icon={FaIconType.Reset}
					hideLabel
					onClick={openHistory}
				/>
				{#if !isStandalone}
					<Button
						label={m.archive_change_campaign()}
						icon={FaIconType.Edit}
						hideLabel
						onClick={() => (changeCampaignOpen = true)}
					/>
				{/if}
				<Button
					label={deleteLabel}
					icon={FaIconType.Delete}
					hideLabel
					danger
					onClick={() => (confirmDeleteOpen = true)}
				/>
			{/snippet}
			{#if isStandalone}
				<div class="mb-4 flex items-center justify-between gap-4">
					<div>
						<p class="text-primary-500 dark:text-primary-400 text-xs tracking-wider uppercase">
							{mlaHeader ?? m.archive_standalone()}
						</p>
						<p class="text-base font-semibold text-black dark:text-white">
							{headerName}
						</p>
					</div>
					<div class="flex gap-2">
						{@render actions()}
					</div>
				</div>
			{:else}
				{#key record.campaignCode}
					<CampaignEditHeader {record} campaignName={headerName} {actions} />
				{/key}
			{/if}

			<Tabs
				direction="horizontal"
				activeTabIndex={activeIndex}
				onTabChange={(i) => (activeTab = tabs[i]?.key ?? 'general')}
				tabs={tabs.map((t) => ({ label: t.label }))}
			/>

			{#key `${id}:${seed}`}
				<ArchiveEditor {record} tab={shownTab} />
			{/key}
		{:else if !deleted}
			<p class="text-primary-500 dark:text-primary-400 text-sm">{m.archive_edit_missing()}</p>
		{/if}
	</DatabaseGate>
</MarginFull>

<Modal
	isOpen={changeCampaignOpen}
	onClose={() => (changeCampaignOpen = false)}
	title={m.archive_change_campaign()}
	maxWidth="lg"
>
	<CampaignSelector
		selected={record?.campaignCode ? (record.campaignCode as Campaign) : null}
		onSelect={(campaign) => {
			changeCampaignOpen = false;
			pendingCampaign = campaign;
		}}
	/>
</Modal>

<ConfirmModal
	isOpen={pendingCampaign !== undefined}
	title={m.archive_change_campaign()}
	confirmLabel={m.archive_change_campaign()}
	danger
	onConfirm={changeCampaign}
	onCancel={() => (pendingCampaign = undefined)}
>
	{m.archive_change_campaign_confirm()}
</ConfirmModal>

<ConfirmModal
	isOpen={confirmDeleteOpen}
	title={deleteLabel}
	confirmLabel={deleteLabel}
	danger
	onConfirm={deleteRecord}
	onCancel={() => (confirmDeleteOpen = false)}
>
	{m.archive_delete_confirm()}
</ConfirmModal>

<ConfirmModal
	isOpen={restoreId !== null}
	title={m.archive_history_title()}
	confirmLabel={m.archive_history_restore()}
	onConfirm={restore}
	onCancel={() => (restoreId = null)}
>
	{isStandalone
		? m.archive_history_restore_confirm_standalone()
		: m.archive_history_restore_confirm()}
</ConfirmModal>

<SnapshotHistoryModal
	isOpen={historyOpen}
	{snapshots}
	standalone={isStandalone}
	onRestore={(id) => {
		historyOpen = false;
		restoreId = id;
	}}
	onClose={() => (historyOpen = false)}
/>
