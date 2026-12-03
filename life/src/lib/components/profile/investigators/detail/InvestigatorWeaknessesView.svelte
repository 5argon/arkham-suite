<!-- @component The basic weaknesses an investigator's decks drew, with how many did; each opens the decks. -->
<script lang="ts">
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		cardDecksContent,
		DecksModal,
		DecksModalState,
		LitTileGrid,
		type LitTile
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		tiles,
		decksDrawing
	}: {
		tiles: LitTile[];
		/** The decks behind a weakness's count. */
		decksDrawing: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
	const openDecks = ({ id }: LitTile) =>
		modal.available
			? () => modal.open(cardDecksContent(id, decksDrawing(id), m.cards_weakness_drawn_by))
			: undefined;
</script>

<LitTileGrid
	layout="flex"
	countPosition="below"
	{tiles}
	tileAction={openDecks}
	empty={m.investigators_weaknesses_empty()}
/>
<DecksModal {modal} />
