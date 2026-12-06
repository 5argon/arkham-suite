<!-- @component Opens someone else's profile, with or without a database: an `.ahlifepro` from a file, kept in this browser until unloaded, or a link to one hosted on Google Drive or Dropbox, downloaded on every visit. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Button,
		FaIconType,
		HelpParagraph,
		SectionSeparator,
		TextInput
	} from '@5argon/arkham-life-ui';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import ErrorNotice from '$lib/components/ErrorNotice.svelte';
	import FilePickerButton from '$lib/components/FilePickerButton.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { errorMessage } from '$lib/database/error-message';
	import * as m from '$lib/paraglide/messages.js';
	import { parseHostedLink, type HostedSource } from '$lib/viewer/hosted-source';
	import { viewer } from '$lib/viewer/viewer.svelte';
	import SubjectRow from './SubjectRow.svelte';

	const opened = $derived(viewer.file);
	const bookmarks = $derived(databaseStore.bookmarks());
	const SERVICE_NAME = { gd: 'Google Drive', dr: 'Dropbox' } as const;

	/** The bookmark whose removal waits for a yes. */
	let removing = $state<HostedSource | null>(null);
	function removeBookmark() {
		if (removing) databaseStore.removeBookmark(removing);
		removing = null;
	}

	let fileError = $state<string | null>(null);

	async function openFile(file: File) {
		fileError = null;
		try {
			const opened = await viewer.openFile(file);
			goto(`/p/external/${opened.subject.uid}`);
		} catch (e) {
			fileError = errorMessage(e);
		}
	}

	let link = $state('');
	let linkError = $state<string | undefined>();
	let downloading = $state(false);

	async function openLink() {
		linkError = undefined;
		const source = parseHostedLink(link);
		if (!source) {
			linkError = m.viewer_link_unrecognized();
			return;
		}
		downloading = true;
		try {
			await viewer.downloadHosted(source, true);
			goto(`/p/${source.service}/${source.id}`);
		} catch (e) {
			linkError = errorMessage(e);
		} finally {
			downloading = false;
		}
	}
</script>

{#if opened}
	<SectionSeparator title={m.viewer_opened_title()} />
	<div class="mb-6">
		<SubjectRow
			subject={opened.subject}
			subProfiles={(opened.subProfiles ?? []).map((s) => s.subject)}
			uidHint={m.framework_page_uid_hint()}
		>
			{#snippet actions()}
				<Button
					label={m.framework_page_view()}
					icon={FaIconType.ExternalLink}
					highlighted
					onClick={`/p/external/${opened.subject.uid}`}
				/>
				<Button
					label={m.viewer_unload()}
					icon={FaIconType.Delete}
					onClick={() => viewer.unload()}
				/>
			{/snippet}
		</SubjectRow>
	</div>
{/if}

{#if databaseStore.hasDatabase}
	<SectionSeparator title={m.viewer_bookmarks_title()} />
	{#if !bookmarks.length}
		<div class="mb-6"><HelpParagraph>{m.viewer_bookmarks_empty()}</HelpParagraph></div>
	{:else}
		<div class="mb-6 flex flex-col gap-2">
			{#each bookmarks as bookmark (`${bookmark.service}/${bookmark.id}`)}
				<SubjectRow subject={bookmark.subject} uidHint={m.framework_page_uid_hint()}>
					{#snippet note()}
						<span class="text-primary-400 text-xs">{SERVICE_NAME[bookmark.service]}</span>
					{/snippet}
					{#snippet actions()}
						<Button
							label={m.framework_page_view()}
							icon={FaIconType.ExternalLink}
							onClick={`/p/${bookmark.service}/${bookmark.id}`}
						/>
						<Button
							label={m.viewer_bookmark_remove()}
							icon={FaIconType.Delete}
							danger
							onClick={() => (removing = { service: bookmark.service, id: bookmark.id })}
						/>
					{/snippet}
				</SubjectRow>
			{/each}
		</div>
	{/if}
{/if}

<SectionSeparator title={m.viewer_file_title()} />
<HelpParagraph>{m.viewer_file_description()}</HelpParagraph>
<div class="mt-3 mb-6">
	<FilePickerButton
		label={m.viewer_file_button()}
		accept=".ahlifepro,application/gzip"
		highlighted={!opened}
		onFile={openFile}
	/>
	{#if fileError}
		<ErrorNotice class="mt-2">{fileError}</ErrorNotice>
	{/if}
</div>

<SectionSeparator title={m.viewer_link_title()} />
<HelpParagraph>{m.viewer_link_description()}</HelpParagraph>
<!-- The form makes Enter open the link too. -->
<form
	class="mt-3 mb-2"
	onsubmit={(e) => {
		e.preventDefault();
		if (!downloading) openLink();
	}}
>
	<TextInput
		bind:value={link}
		label={m.viewer_link_label()}
		placeholder="https://drive.google.com/file/d/…"
		submittable={{ submitText: m.viewer_link_open(), onSubmit: openLink }}
		loading={downloading}
		feedback={{ type: 'error', message: linkError }}
	/>
</form>

<ConfirmModal
	isOpen={removing !== null}
	title={m.viewer_bookmark_remove()}
	confirmLabel={m.viewer_bookmark_remove()}
	danger
	onConfirm={removeBookmark}
	onCancel={() => (removing = null)}
>
	{m.viewer_bookmark_remove_confirm()}
</ConfirmModal>
