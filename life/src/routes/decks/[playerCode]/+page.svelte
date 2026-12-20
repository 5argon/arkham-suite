<script lang="ts">
	import { page } from '$app/state';
	import { BackButton, MarginFull, PageLead, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import PlayerDecks from '$lib/components/decks/PlayerDecks.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findPlayer } from '$lib/database/document';
	import { GUESTS_SLUG, NO_PLAYER_SLUG } from '$lib/components/decks/decks-href';

	const playerCode = $derived(page.params.playerCode ?? '');
	/** The decks no player has. */
	const noPlayer = $derived(playerCode === NO_PLAYER_SLUG);
	/** The guests' decks. */
	const guests = $derived(playerCode === GUESTS_SLUG);
	const player = $derived(
		databaseStore.doc ? findPlayer(databaseStore.doc, playerCode) : undefined
	);
	/** "Pawley's Decks", apart from the Decks page that picks the player. */
	const title = $derived(
		noPlayer
			? m.decks_no_player_title()
			: guests
				? m.decks_guests_title()
				: player
					? m.decks_player_title({ name: player.name })
					: m.decks_page_title()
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
		description={noPlayer
			? m.decks_no_player_description()
			: guests
				? m.decks_guests_description()
				: player
					? m.decks_player_description({ name: player.name })
					: m.decks_page_description()}
		guide={{ href: '/guides/decks', label: m.common_read_guide() }}
	/>

	<DatabaseGate>
		{#snippet children(doc)}
			{@const player = findPlayer(doc, playerCode)}
			{#if noPlayer}
				<PlayerDecks {doc} player={null} />
			{:else if guests}
				<PlayerDecks {doc} player={null} guests />
			{:else if player}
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
