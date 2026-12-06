<script lang="ts">
	import { page } from '$app/state';
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ArkhamBuildImport from '$lib/components/decks/arkham-build/ArkhamBuildImport.svelte';
	import { findPlayer } from '$lib/database/document';

	const uid = $derived(page.params.uid ?? '');
</script>

<svelte:head>
	<title>{m.decks_arkham_build_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.decks_page_title()} onClick={`/decks/${uid}`} />
	</div>
	<PageLead title={m.decks_arkham_build_title()} description={m.decks_arkham_build_description()} />

	<DatabaseGate>
		{#snippet children(doc)}
			{@const player = findPlayer(doc, uid)}
			{#if player}
				<ArkhamBuildImport {doc} {player} />
			{:else}
				<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
					{m.decks_page_unknown_player()}
				</p>
			{/if}
		{/snippet}
	</DatabaseGate>
</MarginFull>
