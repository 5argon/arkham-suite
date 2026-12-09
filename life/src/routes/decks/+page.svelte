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
	import { GUESTS, deckCounts, type DeckKind, type DeckOwner } from '$lib/database/deck-list';
	import { allPlayers, type LocalPlayer } from '$lib/database/document';
	import NoPlayersNotice from '$lib/components/NoPlayersNotice.svelte';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import { decksHref } from '$lib/components/decks/decks-href';

	const kindCount: Record<DeckKind, (p: { count: number }) => string> = {
		archive: m.decks_page_count_archive,
		detached: m.decks_page_count_detached,
		investigator: m.decks_page_count_investigator
	};
	// A player-cards-only build records no campaigns, so no deck is tied to one.
	const kinds: DeckKind[] = playerCardsOnly
		? ['detached', 'investigator']
		: ['archive', 'detached', 'investigator'];

	// With one player, and no decks of no player or of guests, there is no one else to pick.
	onMount(async () => {
		await ensureDatabaseLoaded();
		const doc = databaseStore.doc;
		const elsewhere = doc
			? deckCounts(doc).some((c) => (c.playerCode === null || c.playerCode === GUESTS) && c.decks)
			: false;
		if (doc && doc.players.length === 1 && !elsewhere)
			goto(decksHref(doc.players[0].playerCode), { replaceState: true });
	});
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.decks_page_title() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>
	<PageLead
		title={m.decks_page_title()}
		description={m.decks_page_description()}
		guide={{ href: '/guides/decks', label: m.common_read_guide() }}
	/>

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
			{#snippet line(href: string, name: string, iconCardCode: string | null, code: DeckOwner)}
				{@const count = counts.get(code)}
				<a {href} class="no-underline">
					<ListRow class="hover:bg-primary-200 dark:hover:bg-primary-700">
						<UserDisplay
							username={name}
							card={iconCardCode ? (cardByCode(iconCardCode) ?? null) : null}
							size="sm"
						/>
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
			{#snippet pick(player: LocalPlayer)}
				{@render line(
					decksHref(player.playerCode),
					player.name,
					player.iconCardCode,
					player.playerCode
				)}
			{/snippet}
			{#if doc.players.length}
				<div class="flex flex-col gap-2">
					<StarredPlayerList players={allPlayers(doc)} row={pick} />
				</div>
				<div class="mt-4 flex flex-col gap-2">
					{@render line(decksHref(null), m.decks_no_player(), null, null)}
					{#if counts.get(GUESTS)?.decks}
						{@render line(decksHref(GUESTS), m.decks_guests(), null, GUESTS)}
					{/if}
				</div>
			{/if}
		{/snippet}
	</DatabaseGate>
</MarginFull>
