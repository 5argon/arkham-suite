<!-- @component Decks of a campaign's plays, newest first, as the decks behind a count show them (name over investigator, the player, where and when it was played): the first 7, then a button opening them all, titled `title`. -->
<script lang="ts">
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { CappedList, DeckRows, WidgetNote } from '$lib/components/profile/_primitives';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import { playCountedDecks, type PlayDeckRef } from './play-decks';

	let { items, title }: { items: readonly PlayDeckRef[]; title: string } = $props();

	const profile = getProfileContext();
	const counted = $derived(playCountedDecks(profile?.payload, items));
</script>

{#snippet list(shown: DeckHistoryEntry[])}
	<DeckRows
		decks={shown}
		campaigns={counted.campaigns}
		figure={counted.figure}
		investigatorLinks={false}
	/>
{/snippet}

<CappedList items={counted.listed} limit={7} modalTitle={title} modalWidth="lg" {list} />
{#if counted.hidden}
	<WidgetNote>{m.cards_decks_hidden({ count: counted.hidden })}</WidgetNote>
{/if}
