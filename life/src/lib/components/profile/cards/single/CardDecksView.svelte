<!-- @component The decks that ran a player card, newest first: the latest, and a button for them all. -->
<script lang="ts">
	import { CappedList, DeckRows, WidgetEmpty } from '$lib/components/profile/_primitives';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		decks,
		campaigns,
		title
	}: {
		decks: DeckHistoryEntry[];
		/** The widget's title, for the list of them all. */
		title: string;
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();
</script>

{#if decks.length}
	<CappedList items={decks} limit={5} modalTitle={title} modalWidth="lg">
		{#snippet list(shown)}
			<DeckRows decks={shown} {campaigns} investigatorLinks={false} />
		{/snippet}
	</CappedList>
{:else}
	<WidgetEmpty>{m.cards_single_decks_empty()}</WidgetEmpty>
{/if}
