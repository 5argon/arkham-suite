<!--
@component
Add a guest: one who played in an earlier record, or a new one with the player code they read out
from their own arkham.life (so shared files recognise them). A new guest without one gets a new code.
A code someone here already has is refused.
-->
<script lang="ts">
	import { HelpParagraph, Modal, UserDisplay } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { checkPlayerCode, type PastGuest } from '$lib/database/document';
	import PlayerCodeField from '$lib/components/PlayerCodeField.svelte';
	import PlayerIdentityForm from '$lib/components/PlayerIdentityForm.svelte';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		/** Guests of other records who are not in this one. */
		earlier: PastGuest[];
		/** `playerCode` is null for a new guest without one. */
		onAdd: (fields: { playerCode: string | null; name: string; iconCardCode: string }) => void;
	}
	let { isOpen, onClose, earlier, onAdd }: Props = $props();

	let playerCode = $state('');
	let name = $state('');
	let card = $state<Card | null>(null);

	const check = $derived(playerCode.trim() ? checkPlayerCode(databaseStore.doc, playerCode) : null);

	function close() {
		playerCode = '';
		name = '';
		card = null;
		onClose();
	}
</script>

<Modal {isOpen} onClose={close} title={m.archive_add_guest()} maxWidth="md">
	<div class="flex flex-col gap-3 py-2">
		{#if earlier.length}
			<p class="text-primary-900 dark:text-primary-100 text-sm font-semibold">
				{m.archive_guest_earlier()}
			</p>
			<div class="grid grid-cols-1 gap-1 sm:grid-cols-2">
				{#each earlier as g (g.playerCode)}
					<PickButton
						onclick={() => {
							onAdd({ playerCode: g.playerCode, name: g.name, iconCardCode: g.iconCardCode });
							close();
						}}
					>
						<UserDisplay username={g.name} card={cardByCode(g.iconCardCode) ?? null} size="sm" />
					</PickButton>
				{/each}
			</div>
			<p class="text-primary-900 dark:text-primary-100 mt-2 text-sm font-semibold">
				{m.archive_guest_new()}
			</p>
		{/if}
		<HelpParagraph>{m.archive_add_guest_help()}</HelpParagraph>
		<PlayerCodeField
			label={m.archive_guest_code()}
			bind:value={playerCode}
			placeholder={m.archive_guest_code_placeholder()}
			{check}
		/>
		<PlayerIdentityForm
			bind:name
			bind:card
			nameLabel={m.archive_guest_name()}
			namePlaceholder={m.archive_guest_name_placeholder()}
			previewFallback={m.archive_guest()}
			submitLabel={m.archive_add_guest()}
			canSubmit={(check === null || check.ok) && card !== null}
			onSubmit={({ name, card }) => {
				if (!card || (check && !check.ok)) return;
				onAdd({ playerCode: check?.playerCode ?? null, name, iconCardCode: card.code });
				close();
			}}
		/>
	</div>
</Modal>
