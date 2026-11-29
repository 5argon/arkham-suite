<script lang="ts">
	import { goto } from '$app/navigation';
	import { BackButton, HelpParagraph, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { errorMessage } from '$lib/database/error-message';
	import { readDataFile } from '$lib/database/file-format';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';

	// ─── Single-campaign import (the whole database lives at /database) ───────────
	let sharedError = $state<string | null>(null);
	let busy = $state(false);

	async function handleImportSharedCampaign(file: File) {
		sharedError = null;
		busy = true;
		try {
			const parsed: unknown = await readDataFile(file);
			const rec = databaseStore.importSharedCampaign(parsed);
			if (rec) goto(`/archive/edit?id=${rec.id}`);
		} catch (err) {
			sharedError = errorMessage(err);
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.archive_import_title() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick="/archive" />
	</div>

	<PageLead title={m.archive_import_title()} description={m.archive_import_description()} />

	<DatabaseGate>
		<SectionCard title={m.archive_import_shared_title()}>
			<HelpParagraph>{m.archive_import_shared_help()}</HelpParagraph>
			<div class="mt-3">
				<FilePickerButton
					label={m.archive_import_choose_file()}
					accept=".ahlifecam,.json,application/gzip,application/json"
					disabled={busy}
					onFile={handleImportSharedCampaign}
				/>
			</div>
			{#if sharedError}
				<ErrorNotice class="mt-3">{sharedError}</ErrorNotice>
			{/if}
		</SectionCard>
	</DatabaseGate>

	<p class="text-primary-500 dark:text-primary-400 mt-4 text-sm">
		{m.archive_import_whole_database()}
		<a class="underline" href="/database">{m.database_title()}</a>
	</p>
</MarginFull>
