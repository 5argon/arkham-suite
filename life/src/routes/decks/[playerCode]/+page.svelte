<script lang="ts">
	import { page } from '$app/state';
	import { BackButton, MarginFull, PageLead, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import PlayerDecks from '$lib/components/decks/PlayerDecks.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findPlayer } from '$lib/database/document';

	const playerCode = $derived(page.params.playerCode ?? '');
	const player = $derived(
		databaseStore.doc ? findPlayer(databaseStore.doc, playerCode) : undefined
	);
	/** "Pawley's Decks", apart from the Decks page that picks the player. */
	const title = $derived(
		player ? m.decks_player_title({ name: player.name }) : m.decks_page_title()
	);
	/** With one player, the player picker is skipped on the way in and out. */
	const back = $derived(
		databaseStore.doc && databaseStore.doc.players.length === 1
			? { label: m.common_home(), href: '/' }
			: { label: m.decks_page_title(), href: '/decks' }
	);
</script>

<svelte:head>
	<title>{m.common_page_title({ title })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={back.label} onClick={back.href} />
	</div>
	<PageLead
		{title}
		description={player
			? m.decks_player_description({ name: player.name })
			: m.decks_page_description()}
	/>

	<DatabaseGate>
		{#snippet children(doc)}
			{@const player = findPlayer(doc, playerCode)}
			{#if player}
				<div class="mb-4 flex justify-center">
					<UserDisplay username={player.name} card={cardByCode(player.iconCardCode) ?? null} />
				</div>
				{#key player.playerCode}
					<PlayerDecks {doc} {player} />
				{/key}
			{:else}
				<p class="text-primary-500 dark:text-primary-400 py-8 text-center">
					{m.decks_page_unknown_player()}
				</p>
			{/if}
		{/snippet}
	</DatabaseGate>
</MarginFull>
