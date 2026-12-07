<!--
@component
A free deck's own settings: when it was played and whose it is, or remove it. Each change saves as
it is made.
-->
<script lang="ts">
	import { Button, DateField, FaIconType, Modal, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import { fromDateInput, toDateInput } from '$lib/components/archive/edit/date-input';
	import { databaseStore } from '$lib/database/database.svelte';
	import type { FreeDeckRecord, LocalPlayer } from '$lib/database/document';
	import FreeDeckLine from './FreeDeckLine.svelte';

	interface Props {
		deck: FreeDeckRecord | null;
		/** The roster; a deck can move to anyone on it. */
		players: LocalPlayer[];
		onClose: () => void;
	}
	let { deck, players, onClose }: Props = $props();

	function remove(id: string) {
		databaseStore.removeFreeDecks([id]);
		onClose();
	}
</script>

<Modal isOpen={deck !== null} {onClose} title={m.decks_page_edit_title()} maxWidth="sm">
	{#if deck}
		<div class="flex flex-col gap-4 py-2">
			<FreeDeckLine {deck} />
			<DateField
				label={m.decks_page_add_date()}
				value={toDateInput(deck.date)}
				onchange={(v) => databaseStore.updateFreeDeck(deck.id, { date: fromDateInput(v) })}
				name="playedOn"
				help={m.decks_page_add_date_help()}
				clearable
			/>
			{#if players.length > 1}
				<section class="flex flex-col gap-2">
					<h3 class="text-primary-800 dark:text-primary-200 text-sm font-semibold">
						{m.decks_page_owner()}
					</h3>
					{#each players as player (player.playerCode)}
						<PickButton
							class="flex items-center gap-2 {player.playerCode === deck.ownerCode
								? 'ring-secondary-500 ring-2'
								: ''}"
							onclick={() =>
								databaseStore.updateFreeDeck(deck.id, { ownerCode: player.playerCode })}
						>
							<UserDisplay
								username={player.name}
								card={cardByCode(player.iconCardCode) ?? null}
								size="sm"
							/>
						</PickButton>
					{/each}
				</section>
			{/if}
		</div>
	{/if}
	{#snippet footer()}
		<div class="flex justify-between gap-2">
			{#if deck}
				{@const id = deck.id}
				<Button
					label={m.decks_page_remove()}
					icon={FaIconType.Delete}
					danger
					onClick={() => remove(id)}
				/>
			{/if}
			<Button label={m.decks_page_done()} highlighted onClick={onClose} />
		</div>
	{/snippet}
</Modal>
