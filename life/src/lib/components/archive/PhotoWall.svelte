<!--
@component
Every campaign's and standalone's photo as a contact sheet, newest first: each over its name, its
campaign's (or scenario's) official name, players and date, under the photos' total size. Pressing a
photo opens it large, with the play's details, the photos before and after it, and its archive.
Editing ticks photos to delete them together. A photo deleted here leaves its place until the page is
left, to attach another, and the records without a photo can be shown to attach one.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import {
		Button,
		Checkbox,
		FaIcon,
		FaIconType,
		getToastContext,
		Modal,
		PersonAvatar
	} from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { fileSize } from '$lib/components/database/file-size';
	import CampaignLogButton from '$lib/components/campaign/log-sheet/CampaignLogButton.svelte';
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
	import StandaloneBadge from '$lib/components/campaign/StandaloneBadge.svelte';
	import {
		Chip,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		TipCardSquare
	} from '$lib/components/profile/_primitives';
	import { deckFrontCode } from '$lib/campaign/decks/card-identity';
	import {
		allRecords,
		isStandaloneRecord,
		resolvePlayerCount,
		type CampaignRecord,
		type DatabaseDocument
	} from '$lib/database/document';
	import { databaseStore } from '$lib/database/database.svelte';
	import { campaignName, scenarioTitle } from '$lib/database/record-names';
	import * as m from '$lib/paraglide/messages.js';
	import { attachPhotoFile } from '$lib/photo/attach-photo';
	import { recordPhoto } from '$lib/photo/record-photo';
	import WaitModal from '$lib/components/WaitModal.svelte';

	let { doc }: { doc: DatabaseDocument } = $props();

	const tip = new HoverTipState();
	const toast = getToastContext();

	const when = (r: CampaignRecord) => r.finishDate ?? r.startDate ?? r.createdAt;
	/** Records that had a photo on this visit: one deleted here keeps its place until the page is left. */
	let seen = $state(
		untrack(() => new Set(allRecords(doc).flatMap((r) => (r.photo ? [r.id] : []))))
	);
	let showEmpty = $state(false);
	const cells = $derived(
		allRecords(doc)
			.filter((r) => r.photo || seen.has(r.id) || showEmpty)
			.sort((a, b) => when(b) - when(a))
	);
	const photos = $derived(cells.filter((r) => r.photo));

	/** Each photo's size in bytes, by attachment id. */
	const sizes = $derived(
		Promise.all(
			photos.map(async (r) => [r.photo!, (await recordPhoto(r.photo!))?.bytes ?? 0] as const)
		).then((pairs) => new Map(pairs))
	);
	const sum = (sizes: Map<string, number>, records: CampaignRecord[]) =>
		records.reduce((n, r) => n + (r.photo ? (sizes.get(r.photo) ?? 0) : 0), 0);

	// ─── Editing ─────────────────────────────────────────────────────────────────
	let editing = $state(false);
	let selected = $state(new Set<string>());
	const selectedPhotos = $derived(photos.filter((r) => selected.has(r.id)));
	function toggle(id: string) {
		const next = new Set(selected);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		selected = next;
	}
	function stopEditing() {
		editing = false;
		selected = new Set();
	}
	let askDelete = $state(false);
	async function deleteSelected() {
		askDelete = false;
		const ids = selectedPhotos.map((r) => r.id);
		selected = new Set();
		await databaseStore.removePhotos(ids);
	}

	// ─── Attaching ───────────────────────────────────────────────────────────────
	let input: HTMLInputElement | undefined = $state();
	let attachTo = $state<string | null>(null);
	let busy = $state(false);
	function pick(recordId: string) {
		attachTo = recordId;
		input?.click();
	}
	async function picked(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		(e.currentTarget as HTMLInputElement).value = '';
		const recordId = attachTo;
		if (!file || !recordId) return;
		busy = true;
		const error = await attachPhotoFile(recordId, file);
		busy = false;
		if (error) toast.error(error);
		else seen = new Set([...seen, recordId]);
	}
	/** The photo shown large, by its record's id. */
	let openId = $state<string | null>(null);
	const openIndex = $derived(photos.findIndex((r) => r.id === openId));
	const open = $derived(openIndex >= 0 ? photos[openIndex] : null);

	/** The campaign's or the standalone scenario's own name. */
	const officialName = (r: CampaignRecord) =>
		isStandaloneRecord(r)
			? scenarioTitle(getCampaignLog(r.campaignCode), r.scenario)
			: campaignName(r.campaignCode) || m.archive_campaign_unspecified();
	const name = (r: CampaignRecord) => r.title || officialName(r);
	const investigators = (r: CampaignRecord) => [
		...new Set(r.decks.map((d) => deckFrontCode(d.investigator)))
	];

	function step(by: number) {
		if (openIndex < 0) return;
		openId = photos[(openIndex + by + photos.length) % photos.length].id;
	}
	function onKey(e: KeyboardEvent) {
		if (!open || photos.length < 2) return;
		if (e.key === 'ArrowLeft') step(-1);
		else if (e.key === 'ArrowRight') step(1);
	}
</script>

<svelte:window onkeydown={onKey} />

{#snippet badge(r: CampaignRecord, size: 'sm' | 'md')}
	{#if isStandaloneRecord(r)}
		<StandaloneBadge catalogue={r.campaignCode} scenario={r.scenario} {size} />
	{:else}
		<CampaignBadge campaignCode={r.campaignCode} {size} />
	{/if}
{/snippet}

{#snippet playerCount(r: CampaignRecord)}
	{@const count = resolvePlayerCount(r.playerCount, r.participants.length)}
	{#if count}
		<Chip><PlayerCount players={count} multiHanded={r.multiHanded} {tip} /></Chip>
	{/if}
{/snippet}

<input
	bind:this={input}
	type="file"
	accept="image/*"
	class="hidden"
	onchange={picked}
	aria-label={m.archive_photo_attach()}
/>

<div class="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
	<p class="text-primary-500 text-sm tabular-nums">
		{#await sizes then known}
			{m.archive_photos_total({ count: photos.length, size: fileSize(sum(known, photos)) })}
		{/await}
	</p>
	<Checkbox small label={m.archive_photos_show_empty()} bind:checked={showEmpty} />
</div>
{#if photos.length}
	<div class="mb-4 flex flex-wrap items-center gap-2">
		{#if editing}
			<Button label={m.archive_photos_edit_done()} onClick={stopEditing} />
			<Button
				label={m.archive_photos_delete_selected({ count: selectedPhotos.length })}
				icon={FaIconType.Delete}
				danger
				disabled={!selectedPhotos.length}
				onClick={() => (askDelete = true)}
			/>
		{:else}
			<Button
				label={m.archive_photos_edit()}
				icon={FaIconType.Edit}
				onClick={() => (editing = true)}
			/>
		{/if}
	</div>
{/if}

{#if cells.length}
	<div class="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
		{#each cells as r (r.id)}
			{@const ticked = selected.has(r.id)}
			<div class="flex min-w-0 flex-col gap-1.5">
				{#if r.photo}
					<div class="relative">
						<button
							type="button"
							aria-label={name(r)}
							aria-pressed={editing ? ticked : undefined}
							onclick={() => (editing ? toggle(r.id) : (openId = r.id))}
							class={[
								'bg-primary-100 dark:bg-primary-900 block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded border',
								editing && ticked
									? 'border-secondary-500 ring-secondary-500 ring-2'
									: 'border-primary-200 dark:border-primary-700 hover:border-secondary-500'
							]}
						>
							{#await recordPhoto(r.photo) then photo}
								{#if photo}<img src={photo.url} alt="" class="h-full w-full object-cover" />{/if}
							{/await}
						</button>
						{#if editing}
							<div
								class="bg-primary-50/90 dark:bg-primary-900/90 absolute top-1.5 left-1.5 rounded p-1"
							>
								<Checkbox
									small
									hideLabel
									label={name(r)}
									checked={ticked}
									onChange={() => toggle(r.id)}
								/>
							</div>
						{/if}
					</div>
				{:else}
					<button
						type="button"
						onclick={() => pick(r.id)}
						class="border-primary-300 dark:border-primary-600 text-primary-500 hover:border-secondary-500 hover:text-secondary-600 dark:hover:text-secondary-300 flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded border border-dashed p-2 text-sm"
					>
						<FaIcon icon={FaIconType.Photo} class="text-2xl" />
						{m.archive_photo_attach()}
					</button>
				{/if}
				<div class="min-w-0 space-y-1 text-sm leading-tight">
					<p class="flex min-w-0 items-center gap-1.5">
						<span class="truncate text-black dark:text-white">{name(r)}</span>
						{#if r.draft}
							<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
								{m.common_draft_badge()}
							</Chip>
						{/if}
					</p>
					{#if r.title}
						<p class="flex min-w-0 items-center gap-1.5">
							{@render badge(r, 'sm')}
							<span class="text-primary-500 truncate text-xs">{officialName(r)}</span>
						</p>
					{/if}
					<span class="flex flex-wrap items-center gap-1">
						{#each r.participants as p (p.playerCode)}
							<span
								role="img"
								aria-label={p.name}
								class="flex shrink-0 cursor-default"
								onmouseenter={(ev) => tip.showText(p.name, ev)}
								onmouseleave={tip.hide}
								><PersonAvatar
									person={{ name: p.name, avatarCard: cardByCode(p.iconCardCode) }}
									size="xs"
								/></span
							>
						{/each}
						{@render playerCount(r)}
					</span>
					{#if when(r) !== r.createdAt}
						<p class="text-primary-400 text-xs tabular-nums">{formatFinishDate(when(r))}</p>
					{/if}
				</div>
			</div>
		{/each}
	</div>
{:else}
	<p class="text-primary-500 text-center">{m.archive_photos_none()}</p>
{/if}

<Modal
	isOpen={open !== null}
	onClose={() => (openId = null)}
	maxWidth="xl"
	title={open ? name(open) : ''}
>
	{#if open}
		{@const r = open}
		<div class="space-y-4">
			{#await recordPhoto(r.photo!) then photo}
				{#if photo}
					<img
						src={photo.url}
						alt={name(r)}
						class="border-primary-200 dark:border-primary-700 mx-auto max-h-[62vh] w-auto max-w-full rounded border"
					/>
				{/if}
			{/await}
			<dl class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-sm">
				<dt class="text-primary-500">
					{isStandaloneRecord(r) ? m.archive_photos_scenario() : m.archive_photos_campaign()}
				</dt>
				<dd class="flex min-w-0 items-center gap-2">
					{@render badge(r, 'md')}
					<span class="text-black dark:text-white">{officialName(r)}</span>
				</dd>
				<dt class="text-primary-500">{m.archive_photos_difficulty()}</dt>
				<dd class="flex items-center gap-2">
					<DifficultyCoin difficulty={r.difficulty} size="size-6" {tip} />
					<span class="text-black dark:text-white">{difficultyLabel(r.difficulty)}</span>
				</dd>
				{#if r.participants.length}
					<dt class="text-primary-500">{m.archive_photos_players()}</dt>
					<dd class="flex flex-wrap items-center gap-x-3 gap-y-1">
						{#each r.participants as p (p.playerCode)}
							<span class="flex items-center gap-1.5 text-black dark:text-white">
								<PersonAvatar
									person={{ name: p.name, avatarCard: cardByCode(p.iconCardCode) }}
									size="sm"
								/>
								{p.name}
							</span>
						{/each}
						{@render playerCount(r)}
					</dd>
				{/if}
				{#if investigators(r).length}
					<dt class="text-primary-500">{m.archive_photos_investigators()}</dt>
					<dd class="flex flex-wrap gap-1">
						{#each investigators(r) as code (code)}
							{@const card = cardByCode(code)}
							{#if card}<TipCardSquare {card} {tip} />{/if}
						{/each}
					</dd>
				{/if}
				{#if r.startDate != null || r.finishDate != null}
					<dt class="text-primary-500">{m.archive_photos_dates()}</dt>
					<dd class="flex flex-wrap items-center gap-2 text-black tabular-nums dark:text-white">
						{#if r.startDate != null}{formatFinishDate(r.startDate)}{/if}
						{#if r.startDate != null && r.finishDate != null}<span class="text-primary-400">–</span
							>{/if}
						{#if r.finishDate != null}{formatFinishDate(r.finishDate)}{/if}
					</dd>
				{/if}
			</dl>
		</div>
	{/if}
	{#snippet footer()}
		{#if open}
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex items-center gap-2">
					{#if photos.length > 1}
						<Button
							label={m.archive_photos_previous()}
							icon={FaIconType.LeftSingle}
							hideLabel
							onClick={() => step(-1)}
						/>
						<span class="text-primary-500 text-sm tabular-nums"
							>{openIndex + 1} / {photos.length}</span
						>
						<Button
							label={m.archive_photos_next()}
							icon={FaIconType.RightSingle}
							hideLabel
							onClick={() => step(1)}
						/>
					{/if}
				</div>
				<div class="flex items-center gap-2">
					{#if !isStandaloneRecord(open)}<CampaignLogButton record={open} plain />{/if}
					<Button
						label={m.archive_edit()}
						icon={FaIconType.Edit}
						onClick="/archive/edit?id={open.id}"
					/>
				</div>
			</div>
		{/if}
	{/snippet}
</Modal>

<ConfirmModal
	isOpen={askDelete}
	title={m.archive_photos_delete_title()}
	confirmLabel={m.archive_photos_delete_action()}
	danger
	onConfirm={deleteSelected}
	onCancel={() => (askDelete = false)}
>
	<div class="space-y-2">
		<p>{m.archive_photos_delete_confirm({ count: selectedPhotos.length })}</p>
		{#await sizes then known}
			{@const freed = sum(known, selectedPhotos)}
			<p class="tabular-nums">
				{m.archive_photos_delete_space({
					freed: fileSize(freed),
					after: fileSize(sum(known, photos) - freed)
				})}
			</p>
		{/await}
	</div>
</ConfirmModal>

<WaitModal isOpen={busy} title={m.archive_photo()} message={m.archive_photo_working()} />

<HoverTip {tip} />
