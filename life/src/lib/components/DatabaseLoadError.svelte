<!-- @component Replaces every page that needs the database when the stored one can't be opened: why, then loading a database file or starting a new one in its place. Whatever could still be read can be downloaded first, in case it can be recovered later; replacing it before that asks first. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Button, FaIcon, FaIconType } from '@5argon/arkham-life-ui';

	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	import ConfirmModal from './ConfirmModal.svelte';
	import OpenDatabaseFile from './database/OpenDatabaseFile.svelte';

	interface Props {
		/** Only why, and the download: the page around it offers the rest. */
		explainOnly?: boolean;
	}
	let { explainOnly = false }: Props = $props();

	/** Something stored could be read, and can be downloaded. */
	const hasCopy = databaseStore.hasUnreadableCopy;

	let downloaded = $state(false);
	let busy = $state(false);

	async function download() {
		busy = true;
		try {
			downloaded = (await databaseStore.saveUnreadableCopy()) || downloaded;
		} finally {
			busy = false;
		}
	}

	let confirmStartOver = $state(false);

	function askStartOver() {
		if (databaseStore.unreadableAtRisk) confirmStartOver = true;
		else void startOver();
	}

	async function startOver() {
		confirmStartOver = false;
		await databaseStore.discardUnreadable();
		goto('/new');
	}
</script>

<!-- Not a page: a card in the middle of the screen, so it reads as the app being stuck. -->
<div class="mx-auto my-10 max-w-lg px-2" role="alert">
	<section
		class="flex flex-col gap-4 rounded-lg border border-red-300 bg-white/80 p-6 shadow-lg dark:border-red-800 dark:bg-black/50"
	>
		<div class="flex items-center gap-3">
			<span class="text-2xl text-red-700 dark:text-red-400">
				<FaIcon icon={FaIconType.NoticeError} />
			</span>
			<h1 class="text-xl font-semibold text-black dark:text-white">
				{m.database_load_error_title()}
			</h1>
		</div>

		<div class="flex flex-col gap-1.5">
			<p class="text-primary-800 dark:text-primary-200 text-sm">{m.database_load_error_body()}</p>
			{#if databaseStore.lastError}
				<p
					class="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
				>
					{databaseStore.lastError}
				</p>
			{/if}
		</div>

		{#if !explainOnly}
			<p class="text-primary-800 dark:text-primary-200 text-sm">{m.database_load_error_next()}</p>
			<div class="flex flex-wrap gap-2">
				<OpenDatabaseFile onOpened={() => goto('/')} />
				<Button
					label={m.database_load_error_start_over()}
					icon={FaIconType.Add}
					onClick={askStartOver}
				/>
			</div>
		{/if}

		{#if hasCopy}
			<p class="text-primary-500 dark:text-primary-400 text-xs">
				<button
					type="button"
					class="cursor-pointer underline disabled:cursor-default"
					disabled={busy}
					onclick={download}>{m.database_load_error_download()}</button
				>{#if downloaded}
					· {m.database_load_error_downloaded()}{/if}
			</p>
		{:else if !explainOnly}
			<p class="text-primary-500 dark:text-primary-400 text-xs">
				{m.database_load_error_reload_hint()}
				<button type="button" class="cursor-pointer underline" onclick={() => location.reload()}
					>{m.database_load_error_reload()}</button
				>
			</p>
		{/if}
	</section>
</div>

<ConfirmModal
	isOpen={confirmStartOver}
	title={m.database_load_error_start_over()}
	confirmLabel={m.database_load_error_start_over()}
	danger
	onConfirm={startOver}
	onCancel={() => (confirmStartOver = false)}
>
	{m.database_load_error_start_over_confirm()}
</ConfirmModal>
