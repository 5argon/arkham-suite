<!-- @component Opens someone else's profile, with or without a database: an `.ahlifepro` hosted on Google Drive or Dropbox, from the share link made from its link here or a bookmark, or a file. Each is downloaded or read again on every visit. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import {
		Button,
		FaIconType,
		getToastContext,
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
	import type { ProfileSubject } from '$lib/profile/profile-types';
	import { hostedShareLink, parseHostedLink, type HostedSource } from '$lib/viewer/hosted-source';
	import { viewer } from '$lib/viewer/viewer.svelte';
	import SubjectRow from './SubjectRow.svelte';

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
			goto(`/p/opened/${opened.subject.playerCode}`);
		} catch (e) {
			fileError = errorMessage(e);
		}
	}

	const toast = getToastContext();

	let link = $state('');
	let linkError = $state<string | undefined>();
	let creating = $state(false);
	/** The share link made from the pasted one, with whose profile it opens. */
	let created = $state.raw<{ source: HostedSource; subject: ProfileSubject } | null>(null);
	const shareLink = $derived(created ? hostedShareLink(created.source, page.url.origin) : '');

	async function createLink() {
		linkError = undefined;
		created = null;
		const source = parseHostedLink(link);
		if (!source) {
			linkError = m.viewer_link_unrecognized();
			return;
		}
		creating = true;
		try {
			// Downloading it once tells now whether the link works for whoever opens it.
			const file = await viewer.downloadHosted(source, true);
			created = { source, subject: file.subject };
		} catch (e) {
			linkError = errorMessage(e);
		} finally {
			creating = false;
		}
	}

	/** Keep the made link in the database without opening it. */
	function bookmark() {
		if (!created) return;
		databaseStore.addBookmark(created.source, created.subject);
		toast.success(m.viewer_bookmark_added({ name: created.subject.name }));
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(shareLink);
			toast.success(m.viewer_link_copied());
		} catch {
			toast.error(m.viewer_link_copy_failed());
		}
	}
</script>

<SectionSeparator title={m.viewer_file_title()} />
<div class="mb-6">
	<FilePickerButton
		label={m.viewer_file_button()}
		accept=".ahlifepro,application/gzip"
		onFile={openFile}
	/>
	{#if fileError}
		<ErrorNotice class="mt-2">{fileError}</ErrorNotice>
	{/if}
</div>

<SectionSeparator title={m.viewer_link_title()} />
<HelpParagraph>{m.viewer_link_description()}</HelpParagraph>
<!-- The form makes Enter create the link too. -->
<form
	class="mt-3 mb-6"
	onsubmit={(e) => {
		e.preventDefault();
		if (!creating) createLink();
	}}
>
	<TextInput
		bind:value={link}
		label={m.viewer_link_label()}
		placeholder="https://drive.google.com/file/d/..."
		submittable={{ submitText: m.viewer_link_create(), onSubmit: createLink }}
		loading={creating}
		feedback={{ type: 'error', message: linkError }}
	/>
</form>
{#if created}
	<div class="-mt-3 mb-6 flex flex-col gap-2">
		<p class="text-primary-500 text-sm">{m.viewer_share_link()}</p>
		<p class="text-primary-800 dark:text-primary-100 font-mono text-sm break-all">{shareLink}</p>
		<SubjectRow subject={created.subject} codeHint={m.profiles_player_code_hint()}>
			{#snippet actions()}
				<Button
					label={m.viewer_link_open()}
					icon={FaIconType.ExternalLink}
					onClick={`/p/${created!.source.service}/${created!.source.id}`}
				/>
				<Button label={m.viewer_link_copy()} onClick={copyLink} />
				{#if databaseStore.hasDatabase}
					{@const bookmarked = databaseStore.isBookmarked(created!.source)}
					<Button
						label={bookmarked ? m.viewer_link_bookmarked() : m.viewer_link_bookmark()}
						icon={FaIconType.Star}
						disabled={bookmarked}
						onClick={bookmark}
					/>
				{/if}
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
				<SubjectRow subject={bookmark.subject} codeHint={m.profiles_player_code_hint()}>
					{#snippet note()}
						<span class="text-primary-400 text-xs">{SERVICE_NAME[bookmark.service]}</span>
					{/snippet}
					{#snippet actions()}
						<Button
							label={m.profiles_view()}
							icon={FaIconType.ExternalLink}
							onClick={`/p/${bookmark.service}/${bookmark.id}`}
						/>
						<Button
							label={m.viewer_bookmark_remove()}
							icon={FaIconType.Delete}
							hideLabel
							danger
							onClick={() => (removing = { service: bookmark.service, id: bookmark.id })}
						/>
					{/snippet}
				</SubjectRow>
			{/each}
		</div>
	{/if}
{/if}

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
