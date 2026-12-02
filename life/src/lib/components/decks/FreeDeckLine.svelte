<!-- @component One free deck on a line: its investigator, its name, who it belongs to and when it was played. -->
<script lang="ts">
	import { UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { deckFrontCode, investigatorName } from '$lib/campaign/decks/card-identity';
	import { FinishDate, InvestigatorPortrait } from '$lib/components/profile/_primitives';
	import { chainName } from '$lib/database/deck-list';
	import { findPlayer, type FreeDeckRecord } from '$lib/database/document';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let { deck }: { deck: FreeDeckRecord } = $props();

	const front = $derived(deckFrontCode(deck.investigator));
	const owner = $derived(databaseStore.doc ? findPlayer(databaseStore.doc, deck.ownerUid) : null);
</script>

<div class="flex min-w-0 flex-1 items-center gap-2">
	<InvestigatorPortrait code={front} size="h-9 w-9" />
	<div class="min-w-0 flex-1">
		<p class="truncate text-sm font-semibold text-black dark:text-white">
			{chainName(deck.versions) || investigatorName(front)}
		</p>
		<p class="text-primary-500 flex flex-wrap items-center gap-x-2 text-xs">
			{#if deck.versions.length === 0}<span>{m.decks_page_no_decklist()}</span>{/if}
			{#if deck.date != null}<FinishDate ms={deck.date} />{/if}
		</p>
	</div>
	{#if owner}
		<UserDisplay username={owner.name} card={cardByCode(owner.iconCardCode) ?? null} size="sm" />
	{/if}
</div>
