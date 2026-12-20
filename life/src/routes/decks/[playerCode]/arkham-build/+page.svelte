<script lang="ts">
	import { page } from '$app/state';
	import { BackButton, MarginFull, PageLead, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ArkhamBuildImport from '$lib/components/decks/arkham-build/ArkhamBuildImport.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findPlayer } from '$lib/database/document';
	import { NO_PLAYER_SLUG, decksHref } from '$lib/components/decks/decks-href';

	const playerCode = $derived(page.params.playerCode ?? '');
	const noPlayer = $derived(playerCode === NO_PLAYER_SLUG);
	const owner = $derived(databaseStore.doc ? findPlayer(databaseStore.doc, playerCode) : undefined);
</script>

<svelte:head>
	<title>{m.decks_arkham_build_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton
			label={noPlayer
				? m.decks_no_player_title()
				: owner
					? m.decks_player_title({ name: owner.name })
					: m.decks_page_title()}
			onClick={noPlayer ? decksHref(null) : `/decks/${playerCode}`}
		/>
	</div>
	<PageLead
		title={m.decks_arkham_build_title()}
		description={m.decks_arkham_build_description()}
		guide={{ href: '/guides/decks/arkham-build', label: m.common_read_guide() }}
	/>

	<DatabaseGate>
		{#snippet children(doc)}
			{@const player = findPlayer(doc, playerCode)}
			{#if noPlayer}
				<ArkhamBuildImport {doc} player={null} />
			{:else if player}
				<!-- Whose decks these become, as on their Decks page. -->
				<div class="mb-4 flex justify-center">
					<UserDisplay username={player.name} card={cardByCode(player.iconCardCode) ?? null} />
				</div>
				<ArkhamBuildImport {doc} {player} />
			{:else}
				<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
					{m.decks_page_unknown_player()}
				</p>
			{/if}
		{/snippet}
	</DatabaseGate>
</MarginFull>
