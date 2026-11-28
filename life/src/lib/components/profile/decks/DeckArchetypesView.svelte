<!-- @component The archetypes the decks were built around, each lit by the decks whose final list met it. -->
<script lang="ts">
	import { DECK_ARCHETYPES } from '$lib/campaign/decks/archetypes';
	import { cardByCode } from '$lib/card-data';
	import type { ArchetypeCount } from '$lib/profile/profile-types';
	import { LitTileGrid, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		archetypes,
		lists,
		showUnmet = true
	}: {
		archetypes: ArchetypeCount[];
		/** Decklists the archetypes were read from. */
		lists: number;
		/** Also show, greyed out, the archetypes no deck met. */
		showUnmet?: boolean;
	} = $props();

	const met = $derived(new Map(archetypes.map((a) => [a.id, a])));
	const tiles = $derived(
		DECK_ARCHETYPES.filter((a) => showUnmet || met.has(a.id))
			// Met archetypes first, most decks first; the rest keep the catalogue order.
			.map((a, i) => ({ a, i, decks: met.get(a.id)?.decks ?? 0 }))
			.sort((x, y) => y.decks - x.decks || x.i - y.i)
			.map(({ a, decks }) => {
				const names = (met.get(a.id)?.investigators ?? []).map((c) => cardByCode(c)?.name ?? c);
				const about = m.decks_archetype_about({ id: a.id });
				return {
					id: a.id,
					code: a.emblem,
					label: m.decks_archetype({ id: a.id }),
					count: decks,
					detail: decks
						? `${about} — ${m.decks_archetype_decks({ count: decks })}: ${names.join(', ')}`
						: about
				};
			})
	);
</script>

{#if !lists}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{:else if tiles.length}
	<!-- A few met archetypes sit centred; the whole catalogue fills a grid. -->
	<LitTileGrid
		{tiles}
		layout={showUnmet ? 'grid' : 'flex'}
		colsClass="grid-cols-3 @sm:grid-cols-4 @xl:grid-cols-6 @3xl:grid-cols-9"
	/>
	<WidgetNote>{m.decks_archetypes_note({ count: lists })}</WidgetNote>
{:else}
	<WidgetEmpty>{m.decks_archetypes_empty()}</WidgetEmpty>
{/if}
