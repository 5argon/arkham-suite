<!-- @component The dialogs of the File menu: saving the database and loading another over it, without leaving the page. -->
<script lang="ts">
	import { Modal, TextParagraph, getToastContext } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import DatabaseGate from '../DatabaseGate.svelte';
	import LoadDatabase from './LoadDatabase.svelte';
	import OpenDatabaseFile from './OpenDatabaseFile.svelte';
	import SaveDatabase from './SaveDatabase.svelte';

	interface Props {
		open: 'save' | 'load' | null;
		/** Another database took the current one's place. */
		onLoaded: () => void;
	}
	let { open = $bindable(), onLoaded }: Props = $props();

	const toast = getToastContext();

	function close() {
		open = null;
	}

	function saved() {
		close();
		toast.success(m.database_saved());
	}

	function loaded() {
		close();
		onLoaded();
		toast.success(m.database_loaded());
	}
</script>

<Modal isOpen={open === 'save'} onClose={close} title={m.database_save_action()} maxWidth="sm">
	<SaveDatabase onSaved={saved} />
</Modal>

<Modal
	isOpen={open === 'load'}
	onClose={close}
	title={databaseStore.hasDatabase ? m.database_load_section_title() : m.database_new_open_title()}
	maxWidth="sm"
>
	<DatabaseGate>
		{#snippet empty()}
			<TextParagraph>{m.database_new_open_body()}</TextParagraph>
			<div class="mt-3"><OpenDatabaseFile onOpened={loaded} /></div>
		{/snippet}
		<LoadDatabase onOpened={loaded} />
	</DatabaseGate>
</Modal>
