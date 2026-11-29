<!-- @component What is particular to an investigator's decks: for each specialty (Daisy's Tomes, Diana's cancels, a Dunwich investigator's five off-class cards), the cards run and how many decks ran each. -->
<script lang="ts">
	import { cardLabels, shareTiles } from '$lib/campaign/decks/card-views';
	import type { SpecialtyTally } from '$lib/profile/profile-types';
	import { LitTileGrid, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		specialties,
		lists
	}: {
		specialties: SpecialtyTally[];
		/** The investigator's decklists: the denominator of every share. */
		lists: number;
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
				<SectionLabel
					variant="heading"
					align="center"
					sub={m.investigators_specialty_decks({ count: s.decks, total: lists })}
				>
					{title(s)}
				</SectionLabel>
				<LitTileGrid
					layout="flex"
					tiles={shareTiles(s.cards, lists).map((t) => ({ ...t, label: labels.get(t.code) }))}
				/>
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_specialty_empty()}</WidgetEmpty>
{/if}
