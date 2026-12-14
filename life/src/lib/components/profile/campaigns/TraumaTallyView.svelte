<!-- @component Every investigator a campaign killed, drove insane or devoured, from the campaign decks: the totals, then how many a resolution named outright and how many trauma reaching health or sanity took. Each count opens its decks. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import type { CountSource } from '$lib/campaign/decks/deck-views';
	import type { DeckEnd } from '$lib/campaign/decks/deck-trauma';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import {
		DecksModal,
		DecksModalState,
		StatNumbers,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import { traumaStats } from '$lib/components/profile/investigators/trauma-stats';

	let {
		decks,
		source
	}: {
		/** The campaign decks counted, those of the page's campaign on its page. */
		decks: DeckHistoryEntry[];
		/** Where a count finds the decks it opens. */
		source: CountSource;
	} = $props();

	const modal = new DecksModalState();

	// Trauma that reached both health and sanity counts as both killed and driven insane.
	const ended = (end: DeckEnd) => (d: DeckHistoryEntry) =>
		d.trauma?.end === end || (end === 'insane' && d.trauma?.bothLimits === true);
	const explicit = (end: DeckEnd) => (d: DeckHistoryEntry) =>
		ended(end)(d) && !d.trauma?.limitReached;
	const byLimit = (end: DeckEnd) => (d: DeckHistoryEntry) =>
		ended(end)(d) && d.trauma?.limitReached === true;

	const rows = $derived.by((): StatGroup[] => {
		const stat = traumaStats(decks, source, null);
		const of = (label: string, has: (d: DeckHistoryEntry) => boolean) =>
			stat(label, decks.filter(has).length, has);
		return [
			{
				stats: [
					of(m.campaigns_trauma_killed(), ended('killed')),
					of(m.campaigns_trauma_insane(), ended('insane')),
					of(m.campaigns_trauma_devoured(), ended('devoured'))
				]
			},
			{
				heading: m.campaigns_trauma_explicit(),
				stats: [
					of(m.campaigns_trauma_killed(), explicit('killed')),
					of(m.campaigns_trauma_insane(), explicit('insane')),
					of(m.campaigns_trauma_devoured(), explicit('devoured'))
				]
			},
			{
				heading: m.campaigns_trauma_limit_reached(),
				stats: [
					of(m.campaigns_trauma_killed(), byLimit('killed')),
					of(m.campaigns_trauma_insane(), byLimit('insane'))
				]
			}
		];
	});
</script>

<StatNumbers {rows} {modal} empty={m.campaigns_trauma_empty()} />
<DecksModal {modal} />
