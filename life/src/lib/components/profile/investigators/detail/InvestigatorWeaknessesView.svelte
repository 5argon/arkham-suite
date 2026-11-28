<!-- @component The basic weaknesses one investigator's decks drew. -->
<script lang="ts">
	import type { CardCount } from '$lib/profile/profile-types';
	import { LitTileGrid, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { weaknesses, decks }: { weaknesses: CardCount[]; decks: number } = $props();
</script>

{#if weaknesses.length}
	<LitTileGrid
		layout="flex"
		tiles={weaknesses.map((w) => ({
			id: w.code,
			code: w.code,
			count: w.decks,
			detail: m.cards_of_decks({ count: w.decks, total: decks })
		}))}
	/>
{:else}
	<WidgetEmpty>{m.investigators_weaknesses_empty()}</WidgetEmpty>
{/if}
