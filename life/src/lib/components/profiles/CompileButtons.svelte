<!-- @component Exports one subject's compiled profile, as `.ahlifepro` or plain JSON. -->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let { uid }: { uid: string } = $props();
</script>

<Button
	label={m.framework_page_export_profile_compiled()}
	icon={FaIconType.Export}
	onClick={() => databaseStore.exportCompiledProfileFor(uid, 'gzip')}
/>
<Button
	label={m.framework_page_export_profile_json()}
	icon={FaIconType.Export}
	onClick={() => databaseStore.exportCompiledProfileFor(uid, 'json')}
/>
