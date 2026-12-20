<!-- @component Asks how to export decks, a .zip of deck JSON files or one arkham.build data export, and saves them. -->
<script lang="ts">
	import { FaIcon, FaIconType, Modal, getToastContext } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import PickButton from '$lib/components/PickButton.svelte';
	import { arkhamBuildExport } from '$lib/database/arkham-build-export';
	import { deckJsonFiles, zipFiles } from '$lib/database/deck-json-export';
	import { fileStem } from '$lib/database/file-format';
	import { saveBinaryFile } from '$lib/save-file';
	import type { DeckVersion } from '$lib/database/document';

	interface Props {
		/** The decks to export, each its versions; null while not asking. */
		chains: DeckVersion[][] | null;
		/** Whose decks they are, for the file's name. */
		owner: string;
		onClose: () => void;
	}
	let { chains, owner, onClose }: Props = $props();

	const toast = getToastContext();
	const stem = $derived(fileStem('arkham-life', owner, '-decks'));

	async function saveZip() {
		const { files, written } = deckJsonFiles(chains ?? []);
		if (!written) return;
		const saved = await saveBinaryFile({
			suggestedName: `${stem}.zip`,
			data: zipFiles(files),
			mime: 'application/zip',
			extension: '.zip',
			description: m.decks_export_zip_file()
		});
		if (saved) done(written);
	}
	async function saveSingle() {
		const { json, written, repeated } = arkhamBuildExport(chains ?? []);
		if (!written) return;
		const saved = await saveBinaryFile({
			suggestedName: `${stem}.json`,
			data: new Blob([json], { type: 'application/json' }),
			mime: 'application/json',
			extension: '.json',
			description: m.decks_page_export_file()
		});
		if (saved) done(written, repeated);
	}
	function done(written: number, repeated = 0) {
		const parts = [
			m.decks_page_exported({ count: written }),
			repeated ? m.decks_page_export_repeated({ count: repeated }) : ''
		];
		toast.success(parts.filter(Boolean).join(' '));
		onClose();
	}
</script>

{#snippet choice(icon: FaIconType, title: string, help: string, onclick: () => void)}
	<PickButton
		{onclick}
		class="border-primary-300 hover:border-secondary-500 dark:border-primary-600 dark:hover:border-secondary-400 flex cursor-pointer items-start gap-3 border px-4 py-3"
	>
		<span class="text-secondary-700 dark:text-secondary-300 mt-0.5 shrink-0"><FaIcon {icon} /></span
		>
		<span class="flex min-w-0 flex-col gap-1">
			<span class="font-semibold text-black dark:text-white">{title}</span>
			<span class="text-primary-700 dark:text-primary-300 text-sm">{help}</span>
		</span>
	</PickButton>
{/snippet}

<Modal
	isOpen={chains !== null}
	{onClose}
	title={m.decks_export_title({ count: chains?.length ?? 0 })}
	maxWidth="md"
>
	<div class="flex flex-col gap-3 py-2">
		{@render choice(FaIconType.Export, m.decks_export_zip(), m.decks_export_zip_help(), saveZip)}
		{@render choice(
			FaIconType.Export,
			m.decks_export_single(),
			m.decks_export_single_help(),
			saveSingle
		)}
	</div>
</Modal>
