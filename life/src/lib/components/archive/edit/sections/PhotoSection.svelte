<!--
@component
The record's one photo: attach it, show it in a modal, or remove it. A picked image is made into a
small AVIF here, and only that is kept.
-->
<script lang="ts">
	import { Button, FaIcon, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore, PhotoStoreStalled } from '$lib/database/database.svelte';
	import type { CampaignRecord } from '$lib/database/document';
	import { encodePhoto } from '$lib/photo/encode-photo';
	import type { ShownPhoto } from '$lib/photo/photo-store';
	import { recordPhoto } from '$lib/photo/record-photo';

	let { record }: { record: CampaignRecord } = $props();

	let input: HTMLInputElement | undefined = $state();
	let busy = $state(false);
	let error = $state<string | null>(null);
	let showing = $state(false);

	async function picked(e: Event) {
		const file = (e.currentTarget as HTMLInputElement).files?.[0];
		(e.currentTarget as HTMLInputElement).value = '';
		if (!file) return;
		busy = true;
		error = null;
		try {
			const encoded = await encodePhoto(file);
			await databaseStore.attachPhoto(record.id, encoded.photo);
		} catch (err) {
			console.error('The photo could not be made', err);
			error =
				err instanceof PhotoStoreStalled
					? m.archive_photo_store_stalled()
					: err instanceof Error && err.name === 'EncodingError'
						? m.archive_photo_unreadable()
						: m.archive_photo_failed();
		} finally {
			busy = false;
		}
	}

	const sizeText = (p: ShownPhoto) =>
		p.pixels
			? m.archive_photo_size({ ...p.pixels, kb: (p.bytes / 1024).toFixed(1) })
			: m.archive_photo_bytes({ kb: (p.bytes / 1024).toFixed(1) });
	/** The limit's words around its trait, which is set in bold italic like a card's trait. */
	const limit = m.archive_photo_limit({ trait: '\u0000' }).split('\u0000');
</script>

<input
	bind:this={input}
	type="file"
	accept="image/*"
	class="hidden"
	onchange={picked}
	aria-label={m.archive_photo_attach()}
/>

<div class="space-y-3">
	{#if record.photo}
		{#await recordPhoto(record.photo) then shown}
			{#if shown}<p class="text-primary-500 text-sm tabular-nums">{sizeText(shown)}</p>{/if}
		{/await}
	{:else}
		<div class="text-primary-500 text-sm">
			<p>
				{limit[0]}<strong><em>{m.archive_photo_trait()}</em></strong>{limit[1] ?? ''}
			</p>
			<p>{m.archive_photo_encoding()}</p>
		</div>
	{/if}

	{#if error}
		<p class="text-sm text-red-700 dark:text-red-400">{error}</p>
	{/if}

	<div class="flex flex-wrap gap-2">
		{#if !record.photo}
			<Button label={m.archive_photo_attach()} onClick={() => input?.click()} disabled={busy} />
		{:else}
			<Button
				label={m.archive_photo_show()}
				icon={FaIconType.Photo}
				onClick={() => (showing = true)}
			/>
			<Button
				label={m.archive_photo_remove()}
				onClick={() => void databaseStore.removePhoto(record.id)}
				disabled={busy}
				danger
			/>
		{/if}
	</div>
</div>

<Modal
	isOpen={showing && !!record.photo}
	onClose={() => (showing = false)}
	maxWidth="xl"
	title={record.title || m.archive_photo_trait()}
>
	{#if record.photo}
		{#await recordPhoto(record.photo) then shown}
			{#if shown}
				<img
					src={shown.url}
					alt=""
					class="border-primary-200 dark:border-primary-700 mx-auto max-h-[70vh] w-auto max-w-full rounded border"
				/>
			{/if}
		{/await}
	{/if}
</Modal>

<!-- Nothing else can be done while the photo is made: the page under it could change the record. -->
<Modal isOpen={busy} onClose={() => {}} locked maxWidth="sm" title={m.archive_photo()}>
	<p class="flex items-center gap-3 text-black dark:text-white">
		<FaIcon icon={FaIconType.Loading} spin class="text-primary-500" />
		{m.archive_photo_working()}
	</p>
</Modal>
