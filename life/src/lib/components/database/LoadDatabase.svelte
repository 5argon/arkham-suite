<!-- @component Opening a database file over the current database, with what that replaces. Belongs inside a `DatabaseGate`, like `OpenDatabaseFile`. -->
<script lang="ts">
	import { HelpParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import OpenDatabaseFile from './OpenDatabaseFile.svelte';

	interface Props {
		onOpened: () => void;
	}
	let { onOpened }: Props = $props();
</script>

<!-- The message is fixed text with its own bold, no input. -->
<!-- eslint-disable-next-line svelte/no-at-html-tags -->
<HelpParagraph>{@html m.database_load_section_body()}</HelpParagraph>
<div class="mt-3">
	<OpenDatabaseFile {onOpened} confirmReplace />
</div>
