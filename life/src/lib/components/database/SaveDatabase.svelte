<!-- @component Saving the database as a file: what it is for, and Save (into its file, where the browser allows) and Save As. The home page shows the latest save. -->
<script lang="ts">
	import { Button, FaIconType, TextParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { fileAccess } from '$lib/database/database-file.svelte';

	interface Props {
		onSaved?: () => void;
	}
	let { onSaved }: Props = $props();

	let busy = $state(false);
	async function save(as = false) {
		busy = true;
		try {
			if (await (as ? databaseStore.saveToFileAs() : databaseStore.saveToFile())) onSaved?.();
		} finally {
			busy = false;
		}
	}
</script>

<TextParagraph>{m.database_save_section_body()}</TextParagraph>
<div class="flex flex-wrap gap-2">
	<Button
		highlighted
		label={m.database_save_action()}
		icon={FaIconType.Export}
		disabled={busy}
		onClick={() => save()}
	/>
	{#if fileAccess}
		<Button
			label={m.database_save_as_action()}
			icon={FaIconType.Export}
			disabled={busy}
			onClick={() => save(true)}
		/>
	{/if}
</div>
