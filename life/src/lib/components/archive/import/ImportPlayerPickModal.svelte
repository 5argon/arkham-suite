<!--
@component
Pick who an imported player becomes: whoever has their UID here (or a new guest as the file has
them), one of this database's players, or one of its guests.
-->
<script lang="ts">
	import { Modal, UserDisplay } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import {
		allPlayers,
		type CampaignParticipant,
		type DatabaseDocument,
		type PastGuest
	} from '$lib/database/document';
	import { importTarget } from './share-import';

	interface Props {
		doc: DatabaseDocument;
		guests: readonly PastGuest[];
		/** The player being placed; null keeps the modal closed. */
		from: CampaignParticipant | null;
		/** Who they go to now. */
		current: string | null;
		onPick: (toUid: string) => void;
		onClose: () => void;
	}
	let { doc, guests, from, current, onPick, onClose }: Props = $props();

	const keep = $derived(from ? importTarget(doc, guests, from, from.uid) : null);
	const keepNote = $derived(
		keep?.kind === 'player'
			? m.archive_import_keep_player()
			: keep?.kind === 'guest'
				? m.archive_import_keep_guest()
				: m.archive_import_keep_new()
	);
	const players = $derived(allPlayers(doc).filter((p) => p.uid !== from?.uid));
	const otherGuests = $derived(guests.filter((g) => g.uid !== from?.uid));

	const chosen = (uid: string) =>
		uid === current ? 'bg-secondary-500/15 ring-secondary-500 ring-1' : '';
</script>

{#snippet person(p: CampaignParticipant, note: string)}
	<UserDisplay username={p.name} card={cardByCode(p.iconCardCode) ?? null} size="sm" />
	<span class="text-primary-500 dark:text-primary-400 ml-auto pl-2 text-xs">{note}</span>
{/snippet}

<Modal
	isOpen={from !== null}
	{onClose}
	title={from ? m.archive_import_goes_to({ name: from.name }) : ''}
	maxWidth="md"
>
	{#if from && keep}
		<div class="flex flex-col gap-4 py-2">
			<PickButton
				class="flex items-center gap-2 {chosen(from.uid)}"
				onclick={() => onPick(from.uid)}
			>
				{@render person(keep, keepNote)}
			</PickButton>

			{#if players.length}
				<div>
					<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
						{m.archive_import_group_players()}
					</p>
					<div class="grid grid-cols-1 gap-1 sm:grid-cols-2">
						{#each players as p (p.uid)}
							<PickButton
								class="flex items-center gap-2 {chosen(p.uid)}"
								onclick={() => onPick(p.uid)}
							>
								{@render person(p, '')}
							</PickButton>
						{/each}
					</div>
				</div>
			{/if}

			{#if otherGuests.length}
				<div>
					<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
						{m.archive_import_group_guests()}
					</p>
					<div class="grid grid-cols-1 gap-1 sm:grid-cols-2">
						{#each otherGuests as g (g.uid)}
							<PickButton
								class="flex items-center gap-2 {chosen(g.uid)}"
								onclick={() => onPick(g.uid)}
							>
								{@render person(g, g.uid)}
							</PickButton>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</Modal>
