<!--
@component
A detached deck's own settings: when it was played, or move it to another player or remove it. Each
change saves as it is made.
-->
<script lang="ts">
	import { Button, DateField, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { fromDateInput, toDateInput } from '$lib/components/archive/edit/date-input';
	import { databaseStore } from '$lib/database/database.svelte';
	import type { FreeDeckRecord, LocalPlayer } from '$lib/database/document';
	import FreeDeckLine from './FreeDeckLine.svelte';
	import MoveDecksModal from './MoveDecksModal.svelte';
	import RemoveDecksModal from './RemoveDecksModal.svelte';

	interface Props {
		deck: FreeDeckRecord | null;
		/** The roster; a deck can move to anyone on it. */
		players: LocalPlayer[];
		onClose: () => void;
	}
	let { deck, players, onClose }: Props = $props();

	let moving = $state(false);
	let removing = $state(false);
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
			{#if players.length > (deck.ownerCode ? 1 : 0)}
				<div>
					<Button
						label={deck.ownerCode ? m.decks_page_move() : m.decks_page_move_to_player()}
						icon={FaIconType.Swap}
						onClick={() => (moving = true)}
					/>
				</div>
			{/if}
		</div>
	{/if}
	{#snippet footer()}
		<div class="flex justify-between gap-2">
			{#if deck}
				<Button
					label={deck.ownerCode ? m.decks_page_remove() : m.decks_remove_delete()}
					icon={FaIconType.Delete}
					danger
					onClick={() => (removing = true)}
				/>
			{/if}
			<Button label={m.decks_page_done()} highlighted onClick={onClose} />
		</div>
	{/snippet}
</Modal>

{#if deck}
	<MoveDecksModal
		isOpen={moving}
		ids={[deck.id]}
		from={deck.ownerCode}
		{players}
		onClose={() => (moving = false)}
		onMoved={() => {
			moving = false;
			onClose();
		}}
	/>
	<RemoveDecksModal
		isOpen={removing}
		ids={[deck.id]}
		from={deck.ownerCode}
		onClose={() => (removing = false)}
		onDone={() => {
			removing = false;
			onClose();
		}}
	/>
{/if}
