<script lang="ts">
	import { goto } from '$app/navigation';
	import { BackButton, HelpParagraph, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
	import { readDataFile } from '$lib/database/file-format';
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
			await ensureDatabaseLoaded();
			const parsed: unknown = await readDataFile(file);
			const rec = databaseStore.importSharedCampaign(parsed);
			if (rec) goto(`/archive/edit?id=${rec.id}`);
			else sharedError = m.archive_import_no_database();
		} catch (err) {
			sharedError = err instanceof Error ? err.message : m.database_open_error();
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>{m.archive_import_export_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick="/archive" />
	</div>

	<PageLead title={m.archive_import_title()} description={m.archive_import_description()} />

	<SectionCard title={m.archive_import_shared_title()}>
		<HelpParagraph>{m.archive_import_shared_help()}</HelpParagraph>
		<div class="mt-3">
			<FilePickerButton
				label={m.archive_import_choose_file()}
				accept=".ahlifedb,.ahlifecam,.ahlifepro,.arkhamlife,.json,application/gzip,application/json"
				disabled={busy || !databaseStore.hasDatabase}
				onFile={handleImportSharedCampaign}
			/>
		</div>
		{#if sharedError}
			<ErrorNotice class="mt-3">{sharedError}</ErrorNotice>
		{/if}
	</SectionCard>

	<p class="text-primary-500 dark:text-primary-400 mt-4 text-sm">
		{m.archive_import_whole_database()}
		<a class="underline" href="/database">{m.database_title()}</a>
	</p>
</MarginFull>
