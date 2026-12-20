<!-- @component Compiles one subject's profile into a `.ahlifepro` file. -->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let { playerCode }: { playerCode: string } = $props();
</script>

<Button
	label={m.profiles_compile_button()}
	icon={FaIconType.Export}
	onClick={() => databaseStore.exportCompiledProfileFor(playerCode)}
/>
