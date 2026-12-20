<!-- @component How campaigns took the investigators out: decks killed, driven insane or devoured, each count opening its decks. On an investigator's page their portrait is the background, fading out to the right, in colour while no campaign took them and faded to sepia once one did. -->
<script lang="ts">
	import type { CountSource } from '$lib/campaign/decks/deck-views';
	import type { DeckEnd } from '$lib/campaign/decks/deck-trauma';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import { getCardImagePath } from '@5argon/arkham-life-ui';
	import {
		DecksModal,
		DecksModalState,
		StatNumbers,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { traumaStats } from './trauma-stats';

	let {
		decks,
		source,
		name = null,
		portrait = null
	}: {
		/** The decks counted: every one, a class's or stat's, or one investigator's. */
		decks: DeckHistoryEntry[];
		/** Where a count finds the decks it opens. */
		source: CountSource;
		/** The investigator's name over what a count opens, on their page. */
		name?: string | null;
		/** The investigator whose page it is. */
		portrait?: string | null;
	} = $props();

	const modal = new DecksModalState();

	// Trauma that reached both health and sanity counts as both killed and driven insane.
	const ended = (end: DeckEnd) => (d: DeckHistoryEntry) =>
		d.trauma?.end === end || (end === 'insane' && d.trauma?.bothLimits === true);
	const taken = $derived(decks.some((d) => d.trauma?.end));

	const rows = $derived.by((): StatGroup[] => {
		const stat = traumaStats(decks, source, name);
		const endStat = (end: DeckEnd, label: string) =>
			stat(label, decks.filter(ended(end)).length, ended(end));
		return [
			{
				stats: [
					endStat('killed', m.investigators_death_insanity_killed()),
					endStat('insane', m.investigators_death_insanity_insane()),
					endStat('devoured', m.investigators_death_insanity_devoured())
				],
				// An investigator's page shows their zeros over the portrait.
				keepEmpty: !!portrait
			}
		];
	});
</script>

{#if portrait}
	<!-- Fills the widget's body, which is positioned. -->
	<img
		src={getCardImagePath(portrait, 'square')}
		alt=""
		aria-hidden="true"
		loading="lazy"
		class="death-insanity-portrait pointer-events-none absolute inset-y-0 left-0 aspect-square h-full object-cover {taken
			? 'saturate-[.35] sepia'
			: ''}"
	/>
{/if}
<!-- On a phone the counts start clear of the portrait. -->
<div class={portrait ? 'relative pl-16 sm:pl-0' : ''}>
	<StatNumbers {rows} {modal} empty={m.investigators_death_insanity_empty()} />
</div>
<DecksModal {modal} />

<style>
	.death-insanity-portrait {
		mask-image: linear-gradient(to right, black 35%, transparent);
	}
</style>
