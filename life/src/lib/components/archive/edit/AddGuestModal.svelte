<!--
@component
Add a guest: one who played in an earlier record, or a new one with the UID they read out from their
own arkham.life (so shared files recognise them). A new guest without one gets a fresh UID.
-->
<script lang="ts">
	import { HelpParagraph, Modal, TextInput, UserDisplay } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import type { PastGuest } from '$lib/database/document';
	import { normalizeUid } from '$lib/database/uid';
	import PlayerIdentityForm from '$lib/components/PlayerIdentityForm.svelte';

	interface Props {
		isOpen: boolean;
		onClose: () => void;
		/** Guests of other records who are not in this one. */
		earlier: PastGuest[];
		/** `uid` is null for a new guest without one. */
		onAdd: (fields: { uid: string | null; name: string; iconCardCode: string }) => void;
	}
	let { isOpen, onClose, earlier, onAdd }: Props = $props();

	let uid = $state('');
	let name = $state('');
	let card = $state<Card | null>(null);

	const normalizedUid = $derived(normalizeUid(uid));
	const uidInvalid = $derived(uid.trim().length > 0 && normalizedUid === null);

	function close() {
		uid = '';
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
				{#each earlier as g (g.uid)}
					<PickButton
						onclick={() => {
							onAdd({ uid: g.uid, name: g.name, iconCardCode: g.iconCardCode });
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
		<div>
			<TextInput
				label={m.archive_guest_uid()}
				bind:value={uid}
				placeholder={m.archive_guest_uid_placeholder()}
			/>
			{#if uidInvalid}
				<p class="mt-1 text-xs text-red-600 dark:text-red-400">{m.archive_guest_uid_invalid()}</p>
			{/if}
		</div>
		<PlayerIdentityForm
			bind:name
			bind:card
			nameLabel={m.archive_guest_name()}
			namePlaceholder={m.archive_guest_name_placeholder()}
			previewFallback={m.archive_guest()}
			submitLabel={m.archive_add_guest()}
			canSubmit={!uidInvalid && card !== null}
			onSubmit={({ name, card }) => {
				if (!card) return;
				onAdd({ uid: normalizedUid, name, iconCardCode: card.code });
				close();
			}}
		/>
	</div>
</Modal>
