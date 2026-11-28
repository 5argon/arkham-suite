<!-- @component What is particular to an investigator's decks: for each specialty (Daisy's Tomes, Diana's cancels, a Dunwich investigator's five off-class cards), the cards run and how many decks ran each. -->
<script lang="ts">
	import { cardLabels } from '$lib/campaign/decks/card-views';
	import type { SpecialtyTally } from '$lib/profile/profile-types';
	import { LitTileGrid, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		specialties,
		decks
	}: {
		specialties: SpecialtyTally[];
		/** The investigator's decks. */
		decks: number;
	} = $props();

	const title = (s: SpecialtyTally) =>
		m.investigators_specialty({
			id: s.id,
			cls: s.cls ? m.shared_class({ class: s.cls }) : ''
		});
</script>

{#if specialties.length}
	<div class="space-y-5">
		{#each specialties as s (`${s.id}:${s.cls ?? ''}`)}
			{@const labels = cardLabels(s.cards.map((c) => c.code))}
			<div>
				<SectionLabel variant="heading" align="center">
					{title(s)}
					<span class="text-primary-500 font-normal">
						· {m.investigators_specialty_decks({ count: s.decks, total: decks })}
					</span>
				</SectionLabel>
				<LitTileGrid
					layout="flex"
					tiles={s.cards.map((c) => ({
						id: c.code,
						code: c.code,
						label: labels.get(c.code),
						count: c.decks,
						detail: m.cards_of_decks({ count: c.decks, total: decks })
					}))}
				/>
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_specialty_empty()}</WidgetEmpty>
{/if}
