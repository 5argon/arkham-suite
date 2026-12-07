<!--
@component
Sub-players, starred first. Once anyone is starred, only the starred show until the rest are asked
for.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Button } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { LocalPlayer } from '$lib/database/document';

	interface Props {
		/** Starred first, as `otherPlayers` gives them. */
		players: LocalPlayer[];
		row: Snippet<[LocalPlayer]>;
		/** Everyone shows, starred or not. */
		showAll?: boolean;
	}
	let { players, row, showAll = $bindable(false) }: Props = $props();

	const starred = $derived(players.filter((p) => p.starred));
	const folds = $derived(starred.length > 0 && starred.length < players.length);
	const shown = $derived(folds && !showAll ? starred : players);
</script>

{#each shown as player (player.playerCode)}
	{@render row(player)}
{/each}
{#if folds}
	<div>
		<Button
			label={showAll ? m.players_show_starred() : m.players_show_all({ count: players.length })}
			onClick={() => (showAll = !showAll)}
		/>
	</div>
{/if}
