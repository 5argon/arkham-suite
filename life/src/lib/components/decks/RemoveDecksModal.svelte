<!-- @component Removes detached decks: a player's go to No Player or are deleted; No Player's are deleted. -->
<script lang="ts">
	import { Button, FaIconType, Modal, getToastContext } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';

	interface Props {
		isOpen: boolean;
		/** The detached decks to remove. */
		ids: string[];
		/** Their player; null when they are No Player's already. */
		from: string | null;
		/** Selected decks in a campaign or standalone, which stay. */
		skipped?: number;
		onClose: () => void;
		/** After they were moved or deleted. */
		onDone: () => void;
	}
	let { isOpen, ids, from, skipped = 0, onClose, onDone }: Props = $props();

	const toast = getToastContext();

	function toNoPlayer() {
		const count = ids.length;
		databaseStore.moveFreeDecks(ids, null);
		toast.success(m.decks_page_moved({ count, player: m.decks_no_player() }));
		onDone();
	}
	function remove() {
		const count = ids.length;
		databaseStore.removeFreeDecks(ids);
		toast.success(m.decks_page_deleted({ count }));
		onDone();
	}
</script>

<Modal
	{isOpen}
	{onClose}
	title={from
		? m.decks_player_remove_selected({ count: ids.length })
		: m.decks_no_player_delete_selected({ count: ids.length })}
	maxWidth="sm"
>
	<div class="flex flex-col gap-2 text-sm text-black dark:text-white">
		<p>
			{from
				? m.decks_player_remove_choice_body({ count: ids.length })
				: m.decks_no_player_delete_body({ count: ids.length })}
		</p>
		{#if skipped}
			<p>
				{from
					? m.decks_player_remove_ignores_campaign_decks({ count: skipped })
					: m.decks_no_player_delete_ignores_campaign_decks({ count: skipped })}
			</p>
		{/if}
	</div>
	{#snippet footer()}
		<div class="flex flex-wrap justify-end gap-2">
			<Button label={m.common_cancel()} onClick={onClose} />
			<Button label={m.decks_remove_delete()} icon={FaIconType.Delete} danger onClick={remove} />
			{#if from}
				<Button label={m.decks_remove_to_no_player()} highlighted onClick={toNoPlayer} />
			{/if}
		</div>
	{/snippet}
</Modal>
