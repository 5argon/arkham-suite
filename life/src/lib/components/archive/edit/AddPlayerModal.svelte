<!-- @component Add a player you manage who isn't in this record yet: the starred ones, and the rest one click away. -->
<script lang="ts">
	import { Modal, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import type { LocalPlayer } from '$lib/database/document';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		/** Roster members not in this record yet, starred first. */
		candidates: LocalPlayer[];
		onAdd: (playerCode: string) => void;
	}
	let { isOpen, onClose, candidates, onAdd }: Props = $props();
</script>

<Modal {isOpen} {onClose} title={m.archive_add_participant_title()} maxWidth="sm">
	<div class="py-2">
		{#if candidates.length > 0}
			<div class="flex flex-col gap-1">
				<StarredPlayerList players={candidates}>
					{#snippet row(r)}
						<PickButton
							onclick={() => {
								onAdd(r.playerCode);
								onClose();
							}}
						>
							<UserDisplay username={r.name} card={cardByCode(r.iconCardCode) ?? null} size="sm" />
						</PickButton>
					{/snippet}
				</StarredPlayerList>
			</div>
		{:else}
			<p class="text-primary-500 dark:text-primary-400 text-sm">
				{m.archive_add_participant_no_roster()}
				<a href="/players" class="text-secondary-600 dark:text-secondary-400 underline"
					>{m.archive_add_participant_manage_players()}</a
				>
			</p>
		{/if}
	</div>
</Modal>
