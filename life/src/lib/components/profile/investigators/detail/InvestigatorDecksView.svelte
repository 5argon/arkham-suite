<!-- @component The decks the subject played with an investigator, newest first: the latest, and a button for them all. -->
<script lang="ts">
	import type { DeckListing } from '$lib/campaign/decks/deck-views';
	import {
		CappedList,
		DeckRows,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		listing,
		campaigns
	}: {
		/** A deck of a campaign that is not listed on the profile stays out of the list, not out of
		 *  the sums. A free deck is listed without a campaign. */
		listing: DeckListing;
		/** Whether the profile shows campaigns. */
		campaigns: boolean;
	} = $props();

	/** How many show before the button. */
	const LATEST = 5;
</script>

{#if listing.listed.length}
	<CappedList
		items={listing.listed}
		limit={LATEST}
		modalTitle={m.framework_label_investigator_decks()}
		modalWidth="lg"
	>
		{#snippet list(decks)}
			<DeckRows {decks} {campaigns} options sameInvestigator />
		{/snippet}
	</CappedList>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
{#if campaigns && listing.hidden > 0}
	<WidgetNote>{m.investigators_decks_hidden({ count: listing.hidden })}</WidgetNote>
{/if}
{#if campaigns && listing.standalone > 0}
	<WidgetNote>{m.investigators_decks_standalone({ count: listing.standalone })}</WidgetNote>
{/if}
