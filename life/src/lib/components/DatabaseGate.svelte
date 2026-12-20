<!-- @component Renders `children` with the loaded document: a spinner until storage has been read, and `empty` (the "no database" notice by default) when there is no database. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	import { databaseStore } from '$lib/database/database.svelte';
	import type { DatabaseDocument } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';

	import NoDatabaseNotice from './NoDatabaseNotice.svelte';
	import Spinner from './Spinner.svelte';

	interface Props {
		children: Snippet<[DatabaseDocument]>;
		empty?: Snippet;
	}

	const { children, empty }: Props = $props();
</script>

{#if databaseStore.status === 'loading'}
	<div class="text-primary-400 flex items-center justify-center gap-2 py-16 text-sm">
		<Spinner />
		{m.database_loading()}
	</div>
{:else if databaseStore.doc}
	{@render children(databaseStore.doc)}
{:else if empty}
	{@render empty()}
{:else}
	<NoDatabaseNotice />
{/if}
