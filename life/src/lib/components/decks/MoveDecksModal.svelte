<!-- @component Moves detached decks to another player: pressing a player moves them at once. -->
<script lang="ts">
	import { Modal, UserDisplay, getToastContext } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import type { LocalPlayer } from '$lib/database/document';

	interface Props {
		isOpen: boolean;
		/** The detached decks to move. */
		ids: string[];
		/** Their player now, left out of the list; null when they are No Player's. */
		from: string | null;
		players: LocalPlayer[];
		onClose: () => void;
		/** After they moved. */
		onMoved: () => void;
	}
	let { isOpen, ids, from, players, onClose, onMoved }: Props = $props();

	const toast = getToastContext();
	const others = $derived(players.filter((p) => p.playerCode !== from));

	function move(player: LocalPlayer) {
		const count = ids.length;
		databaseStore.moveFreeDecks(ids, player.playerCode);
		toast.success(m.decks_page_moved({ count, player: player.name }));
		onMoved();
	}
</script>

<Modal {isOpen} {onClose} title={m.decks_page_move_title({ count: ids.length })} maxWidth="sm">
	<div class="flex flex-col gap-2 py-2">
		{#each others as player (player.playerCode)}
			<PickButton onclick={() => move(player)}>
				<UserDisplay
					username={player.name}
					card={cardByCode(player.iconCardCode) ?? null}
					size="sm"
				/>
			</PickButton>
		{/each}
	</div>
</Modal>
