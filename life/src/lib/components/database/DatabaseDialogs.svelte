<!-- @component The File menu's dialog for loading another database over the current one, without leaving the page. -->
<script lang="ts">
	import { Modal, TextParagraph, getToastContext } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import DatabaseGate from '../DatabaseGate.svelte';
	import LoadDatabase from './LoadDatabase.svelte';
	import OpenDatabaseFile from './OpenDatabaseFile.svelte';

	interface Props {
		open: 'load' | null;
		/** Another database took the current one's place. */
		onLoaded: () => void;
	}
	let { open = $bindable(), onLoaded }: Props = $props();

	const toast = getToastContext();

	function close() {
		open = null;
	}

	function loaded() {
		close();
		onLoaded();
		toast.success(m.database_loaded());
	}
</script>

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
