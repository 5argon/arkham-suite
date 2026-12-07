<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { BackButton, MarginFull, PageLead, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ListRow from '$lib/components/ListRow.svelte';
	import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
	import { databaseStore } from '$lib/database/database.svelte';
	import { playerCardsOnly } from '$lib/features';
	import { deckCounts, type DeckKind } from '$lib/database/deck-list';
	import { allPlayers, type LocalPlayer } from '$lib/database/document';
	import NoPlayersNotice from '$lib/components/NoPlayersNotice.svelte';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';

	const kindCount: Record<DeckKind, (p: { count: number }) => string> = {
		archive: m.decks_page_count_archive,
		detached: m.decks_page_count_detached,
		investigator: m.decks_page_count_investigator
	};
	// A player-cards-only build records no campaigns, so no deck is tied to one.
	const kinds: DeckKind[] = playerCardsOnly
		? ['detached', 'investigator']
		: ['archive', 'detached', 'investigator'];

	// With one player there is no one else to pick.
	onMount(async () => {
		await ensureDatabaseLoaded();
		const doc = databaseStore.doc;
		if (doc && doc.players.length === 1)
			goto(`/decks/${doc.players[0].playerCode}`, { replaceState: true });
	});
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.decks_page_title() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>
	<PageLead title={m.decks_page_title()} description={m.decks_page_description()} />

	<DatabaseGate>
		{#snippet children(doc)}
			{@const counts = new Map(deckCounts(doc).map((c) => [c.playerCode, c]))}
			{#if doc.players.length === 0}
				<NoPlayersNotice />
			{:else}
				<p class="text-primary-700 dark:text-primary-300 mb-3 text-sm">
					{m.decks_page_pick_player()}
				</p>
			{/if}
			{#snippet pick(player: LocalPlayer)}
				<a href="/decks/{player.playerCode}" class="no-underline">
					<ListRow class="hover:bg-primary-200 dark:hover:bg-primary-700">
						<UserDisplay
							username={player.name}
							card={cardByCode(player.iconCardCode) ?? null}
							size="sm"
						/>
						{@const count = counts.get(player.playerCode)}
						<div
							class="text-primary-500 dark:text-primary-400 ml-auto flex min-w-0 flex-col items-end text-right tabular-nums"
						>
							<span class="text-sm">{m.decks_page_count({ count: count?.decks ?? 0 })}</span>
							{#if count?.decks}
								<span class="flex flex-wrap justify-end gap-x-3 text-xs">
									{#each kinds.filter((k) => count[k] > 0) as kind (kind)}
										<span class="whitespace-nowrap">{kindCount[kind]({ count: count[kind] })}</span>
									{/each}
								</span>
							{/if}
						</div>
					</ListRow>
				</a>
			{/snippet}
			{#if doc.players.length}
				<div class="flex flex-col gap-2">
					<StarredPlayerList players={allPlayers(doc)} row={pick} />
				</div>
			{/if}
		{/snippet}
	</DatabaseGate>
</MarginFull>
