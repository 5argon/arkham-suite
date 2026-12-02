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
	import { deckCounts } from '$lib/database/deck-list';
	import { otherPlayers, type LocalPlayer } from '$lib/database/document';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';

	// With only the owner on the roster there is no one to pick.
	onMount(async () => {
		await ensureDatabaseLoaded();
		const doc = databaseStore.doc;
		if (doc && doc.players.length === 0) goto(`/decks/${doc.owner.uid}`, { replaceState: true });
	});
</script>

<svelte:head>
	<title>{m.decks_page_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>
	<PageLead title={m.decks_page_title()} description={m.decks_page_description()} />

	<DatabaseGate>
		{#snippet children(doc)}
			{@const counts = new Map(deckCounts(doc).map((c) => [c.uid, c.decks]))}
			<p class="text-primary-700 dark:text-primary-300 mb-3 text-sm">
				{m.decks_page_pick_player()}
			</p>
			{#snippet pick(player: LocalPlayer)}
				<a href="/decks/{player.uid}" class="no-underline">
					<ListRow class="hover:bg-primary-200 dark:hover:bg-primary-700">
						<UserDisplay
							username={player.name}
							card={cardByCode(player.iconCardCode) ?? null}
							size="sm"
						/>
						<span class="text-primary-500 dark:text-primary-400 ml-auto text-sm tabular-nums">
							{m.decks_page_count({ count: counts.get(player.uid) ?? 0 })}
						</span>
					</ListRow>
				</a>
			{/snippet}
			<div class="flex flex-col gap-2">
				{@render pick(doc.owner)}
				<StarredPlayerList players={otherPlayers(doc)} row={pick} />
			</div>
		{/snippet}
	</DatabaseGate>
</MarginFull>
