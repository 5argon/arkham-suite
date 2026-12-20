<!-- @component One free deck: its banner, with who it belongs to (or No Player) and when it was played. -->
<script lang="ts">
	import { UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { FinishDate } from '$lib/components/profile/_primitives';
	import { findPlayer, type FreeDeckRecord } from '$lib/database/document';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import RecordedDeckBanner from './RecordedDeckBanner.svelte';

	let { deck }: { deck: FreeDeckRecord } = $props();

	const owner = $derived(
		databaseStore.doc && deck.ownerCode ? findPlayer(databaseStore.doc, deck.ownerCode) : null
	);
</script>

<RecordedDeckBanner {deck}>
	{#snippet footer()}
		<div
			class="text-primary-600 dark:text-primary-300 flex flex-wrap items-center justify-between gap-x-3 text-xs"
		>
			<p class="flex items-center gap-x-1.5">
				{#if deck.date != null}<FinishDate ms={deck.date} />{:else}<span
						>{m.decks_page_undated()}</span
					>{/if}
				{#if deck.versions.length === 0}
					<span aria-hidden="true">·</span>
					<span>{m.decks_page_no_decklist()}</span>
				{/if}
			</p>
			{#if owner}
				<UserDisplay
					username={owner.name}
					card={cardByCode(owner.iconCardCode) ?? null}
					size="sm"
				/>
			{:else if deck.ownerCode === null}
				<span>{m.decks_no_player()}</span>
			{/if}
		</div>
	{/snippet}
</RecordedDeckBanner>
