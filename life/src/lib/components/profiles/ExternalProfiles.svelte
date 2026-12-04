<!-- @component Other people's compiled profiles: opens an `.ahlifepro` and lists the ones kept in the database. -->
<script lang="ts">
	import { Button, FaIconType, HelpParagraph, SectionSeparator } from '@5argon/arkham-life-ui';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import { parseCompiledProfileFile } from '$lib/database/compiled-profile';
	import { databaseStore } from '$lib/database/database.svelte';
	import { errorMessage } from '$lib/database/error-message';
	import { readDataFile } from '$lib/database/file-format';
	import * as m from '$lib/paraglide/messages.js';
	import SubjectRow from './SubjectRow.svelte';

	const loaded = $derived(databaseStore.loadedSubjects());

	/** An ISO timestamp as a date; text that is not a date passes through. */
	function fmtDate(iso: string): string {
		const ms = Date.parse(iso);
		return Number.isNaN(ms) ? iso : formatFinishDate(ms);
	}

	let loadError = $state<string | null>(null);

	async function handleLoadFile(file: File) {
		loadError = null;
		try {
			databaseStore.loadCompiledProfile(parseCompiledProfileFile(await readDataFile(file)));
		} catch (e) {
			loadError = errorMessage(e);
		}
	}

	/** The loaded profile whose removal waits for a yes. */
	let removeUid = $state<string | null>(null);
	function removeLoaded() {
		if (removeUid) databaseStore.removeLoadedProfile(removeUid);
		removeUid = null;
	}
</script>

<SectionSeparator title={m.framework_page_external_load_title()} />
<HelpParagraph>{m.framework_page_external_load_description()}</HelpParagraph>
<div class="mt-3 mb-2">
	<FilePickerButton
		label={m.framework_page_external_open_button()}
		accept=".ahlifepro,.json,application/gzip,application/json"
		highlighted
		onFile={handleLoadFile}
	/>
</div>
{#if loadError}
	<ErrorNotice class="mb-2">{loadError}</ErrorNotice>
{/if}

<SectionSeparator title={m.framework_page_external_loaded_section()} />
{#if !loaded.length}
	<HelpParagraph>{m.framework_page_external_empty()}</HelpParagraph>
{:else}
	<div class="mb-2 flex flex-col gap-2">
		{#each loaded as entry (entry.subject.uid)}
			<SubjectRow
				subject={entry.subject}
				subProfiles={entry.subProfiles}
				uidHint={m.framework_page_uid_hint()}
			>
				{#snippet note()}
					<span class="text-primary-400 text-xs"
						>{m.framework_page_external_exported({ date: fmtDate(entry.exportedAt) })}</span
					>
				{/snippet}
				{#snippet actions()}
					<Button
						label={m.framework_page_loaded_open()}
						icon={FaIconType.ExternalLink}
						onClick={`/p/loaded/${entry.subject.uid}`}
					/>
					<Button
						label={m.framework_page_export_profile_compiled()}
						icon={FaIconType.Export}
						onClick={() => databaseStore.exportLoadedProfile(entry.subject.uid, 'gzip')}
					/>
					<Button
						label={m.framework_page_export_profile_json()}
						icon={FaIconType.Export}
						onClick={() => databaseStore.exportLoadedProfile(entry.subject.uid, 'json')}
					/>
					<Button
						label={m.framework_page_remove()}
						icon={FaIconType.Delete}
						onClick={() => (removeUid = entry.subject.uid)}
					/>
				{/snippet}
			</SubjectRow>
		{/each}
	</div>
{/if}

<ConfirmModal
	isOpen={removeUid !== null}
	title={m.framework_page_remove()}
	confirmLabel={m.framework_page_remove()}
	danger
	onConfirm={removeLoaded}
	onCancel={() => (removeUid = null)}
>
	{m.framework_page_remove_confirm()}
</ConfirmModal>
