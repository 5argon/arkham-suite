<!-- @component Picks an `.ahlifedb` and opens it as the database, through the browser's Open dialog where it gives a file Save can write back into, else a file input. Belongs inside a `DatabaseGate`: opening before storage has been read would let the late read land on top of the opened file. -->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		fileAccess,
		pickDatabaseFile,
		type WritableFileHandle
	} from '$lib/database/database-file.svelte';
	import { errorMessage } from '$lib/database/error-message';
	import { fileType, readDataFile } from '$lib/database/file-format';
	import { parseDatabaseDocument } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';

	import ConfirmModal from '../ConfirmModal.svelte';
	import ErrorNotice from '../ErrorNotice.svelte';
	import FilePickerButton from '../FilePickerButton.svelte';

	interface Props {
		onOpened: () => void;
		/** Confirm before replacing a database that is already open. */
		confirmReplace?: boolean;
		disabled?: boolean;
	}

	const { onOpened, confirmReplace = false, disabled = false }: Props = $props();

	let busy = $state(false);
	let error = $state<string | null>(null);
	interface Picked {
		file: File;
		handle?: WritableFileHandle;
	}
	/** The picked file, while the replacement waits for a yes. */
	let pending = $state<Picked | null>(null);

	/** Loading would replace a stored database that can't be opened and was never downloaded. */
	const overUnreadable = $derived(databaseStore.unreadableAtRisk);

	function pick(picked: Picked) {
		if ((confirmReplace && databaseStore.hasDatabase) || overUnreadable) pending = picked;
		else void open(picked);
	}

	async function pickWithDialog() {
		error = null;
		try {
			const picked = await pickDatabaseFile(fileType('db'));
			if (picked) pick(picked);
		} catch (e) {
			error = errorMessage(e);
		}
	}

	function confirmPending() {
		const picked = pending;
		pending = null;
		if (picked) void open(picked);
	}

	async function open({ file, handle }: Picked) {
		error = null;
		busy = true;
		try {
			const value = await readDataFile(file);
			// Storage that could not be read gives way to the opened file, once it is known to open.
			parseDatabaseDocument(value);
			if (databaseStore.status === 'error') await databaseStore.discardUnreadable();
			await databaseStore.importDocument(
				value,
				{ name: file.name, bytes: file.size, savedAt: file.lastModified },
				handle
			);
			onOpened();
		} catch (e) {
			error = errorMessage(e);
			busy = false;
		}
	}
</script>

{#if fileAccess}
	<Button
		label={m.database_open_choose_file()}
		icon={FaIconType.Import}
		disabled={disabled || busy}
		onClick={pickWithDialog}
	/>
{:else}
	<FilePickerButton
		label={m.database_open_choose_file()}
		accept=".ahlifedb,application/gzip"
		disabled={disabled || busy}
		onFile={(file) => pick({ file })}
	/>
{/if}
{#if error}
	<ErrorNotice class="mt-3">{error}</ErrorNotice>
{/if}

<ConfirmModal
	isOpen={pending !== null}
	title={m.database_replace_title()}
	confirmLabel={m.database_open_replace_action()}
	danger
	onConfirm={confirmPending}
	onCancel={() => (pending = null)}
>
	{overUnreadable ? m.database_open_replace_unreadable() : m.database_open_replace_confirm()}
</ConfirmModal>
