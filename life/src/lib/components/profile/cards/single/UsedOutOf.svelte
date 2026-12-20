<!-- @component "X / Y (Z%)": some decks out of a total, the count opening those decks. -->
<script lang="ts">
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import { DecksButton, type DecksModalState } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';

	let {
		decks,
		total,
		title,
		modal,
		campaigns
	}: {
		decks: DeckHistoryEntry[];
		total: number;
		/** The decks dialog's title, and what the count is of. */
		title: string;
		modal: DecksModalState;
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();
</script>

{#if decks.length && modal.available}
	<DecksButton
		label="{title}: {decks.length} / {total}"
		{modal}
		content={() => ({
			title,
			summary: m.cards_single_decks_count({ count: decks.length }),
			decks: { listed: decks, hidden: 0, campaigns, investigatorLinks: false }
		})}>{decks.length}</DecksButton
	>{:else}{decks.length}{/if}
/ {total}
<span class="text-primary-600 dark:text-primary-300"
	>({sharePercent({ played: decks.length, total })}%)</span
>
