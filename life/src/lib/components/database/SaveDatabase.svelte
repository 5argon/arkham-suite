<!-- @component Saving the database as a file: what it is for, and the button. The home page shows the latest save. -->
<script lang="ts">
	import { Button, FaIconType, TextParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';

	interface Props {
		onSaved?: () => void;
	}
	let { onSaved }: Props = $props();

	let busy = $state(false);
	async function save() {
		busy = true;
		try {
			if (await databaseStore.saveToFile()) onSaved?.();
		} finally {
			busy = false;
		}
	}
</script>

<TextParagraph>{m.database_save_section_body()}</TextParagraph>
<Button
	highlighted
	label={m.database_save_action()}
	icon={FaIconType.Export}
	disabled={busy}
	onClick={save}
/>
