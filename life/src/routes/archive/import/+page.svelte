<script lang="ts">
	import { goto } from '$app/navigation';
	import { BackButton, HelpParagraph, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { readCampaignShare } from '$lib/database/campaign-share';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		freeDeckMatches,
		hasFreeDeckMatch,
		type FreeDeckMatches
	} from '$lib/database/deck-identity';
	import { errorMessage } from '$lib/database/error-message';
	import { readDataFile } from '$lib/database/file-format';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';
	import FreeDeckReplaceModal from '$lib/components/decks/FreeDeckReplaceModal.svelte';

	// ─── Single-campaign import (the whole database lives at /database) ───────────
	let sharedError = $state<string | null>(null);
	let busy = $state(false);
	/** A read file whose decks may record the same plays as free decks. */
	let pending = $state<{ value: unknown; matches: FreeDeckMatches[] } | null>(null);

	async function handleImportSharedCampaign(file: File) {
		sharedError = null;
		busy = true;
		try {
			const parsed: unknown = await readDataFile(file);
			const doc = databaseStore.doc;
			const matches = doc
				? freeDeckMatches(
						doc,
						readCampaignShare(parsed).decks.map((d) => ({
							investigator: d.investigator,
							versions: d.versions,
							ownerUid: d.ownerUid
						}))
					)
				: [];
			if (hasFreeDeckMatch(matches)) pending = { value: parsed, matches };
			else finish(parsed, new Set());
		} catch (err) {
			sharedError = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	function confirmPending(replaced: Set<string>) {
		if (!pending) return;
		const { value } = pending;
		pending = null;
		finish(value, replaced);
	}

	function finish(value: unknown, replaced: Set<string>) {
		try {
			const rec = databaseStore.importSharedCampaign(value, [...replaced]);
			if (rec) goto(`/archive/edit?id=${rec.id}`);
		} catch (err) {
			sharedError = errorMessage(err);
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

	{#if pending}
		<FreeDeckReplaceModal
			matches={pending.matches}
			confirmLabel={m.decks_replace_import_campaign()}
			onConfirm={confirmPending}
			onCancel={() => (pending = null)}
		/>
	{/if}

	<p class="text-primary-500 dark:text-primary-400 mt-4 text-sm">
		{m.archive_import_whole_database()}
		<a class="underline" href="/database">{m.database_title()}</a>
	</p>
</MarginFull>
