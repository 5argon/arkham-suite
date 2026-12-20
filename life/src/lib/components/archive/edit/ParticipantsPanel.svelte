<!--
@component
A record's participants: roster members resolve live, guests are frozen labels (editable here). Add
players you manage, guests, or a whole play group.
-->
<script lang="ts">
	import { Button, FaIconType, Modal, SectionSeparator, UserDisplay } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import ListRow from '$lib/components/ListRow.svelte';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import SubjectNames from '$lib/components/SubjectNames.svelte';
	import PickButton from '$lib/components/PickButton.svelte';
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import { databaseStore } from '$lib/database/database.svelte';
	import { allPlayers, findPlayer, pastGuests } from '$lib/database/document';
	import type { ResolvedPlayer } from '$lib/database/repository';
	import GuestChip from '../GuestChip.svelte';
	import PlayerIdentityForm from '$lib/components/PlayerIdentityForm.svelte';
	import AddGuestModal from './AddGuestModal.svelte';
	import AddPlayerModal from './AddPlayerModal.svelte';

	interface Props {
		recordId: string;
		players: ResolvedPlayer[];
		isStandalone: boolean;
	}
	let { recordId, players, isStandalone }: Props = $props();

	const doc = $derived(databaseStore.doc);
	const playGroups = $derived(doc?.playGroups ?? []);
	const rosterCandidates = $derived.by(() => {
		const present = new Set(players.map((p) => p.playerCode));
		return doc ? allPlayers(doc).filter((r) => !present.has(r.playerCode)) : [];
	});

	const earlierGuests = $derived.by(() => {
		const present = new Set(players.map((p) => p.playerCode));
		return doc ? pastGuests(doc).filter((g) => !present.has(g.playerCode)) : [];
	});

	let addPlayerOpen = $state(false);
	let addGuestOpen = $state(false);
	let addPlayGroupOpen = $state(false);
	let editGuest = $state<{ playerCode: string; name: string; card: Card | null } | null>(null);

	function addPlayGroup(memberCodes: string[]) {
		for (const playerCode of memberCodes) {
			const member = doc && findPlayer(doc, playerCode);
			if (member) databaseStore.addParticipant(recordId, member);
		}
		addPlayGroupOpen = false;
	}

	function addGuest(fields: { playerCode: string | null; name: string; iconCardCode: string }) {
		if (fields.playerCode)
			databaseStore.addParticipant(recordId, { ...fields, playerCode: fields.playerCode });
		else databaseStore.addOneOffGuest(recordId, fields);
	}

	function saveGuest({ name, card }: { name: string; card: Card | null }) {
		if (!editGuest) return;
		databaseStore.updateParticipant(recordId, editGuest.playerCode, {
			name,
			...(card ? { iconCardCode: card.code } : {})
		});
		editGuest = null;
	}

	const tip = new HoverTipState();
</script>

<SectionSeparator title={isStandalone ? m.archive_players_standalone() : m.archive_players()} />

<div class="mt-4 flex flex-wrap gap-2">
	<Button
		label={m.archive_add_participant()}
		icon={FaIconType.Add}
		onClick={() => (addPlayerOpen = true)}
	/>
	{#if playGroups.length > 0}
		<Button
			label={m.archive_add_play_group()}
			icon={FaIconType.PlayGroup}
			onClick={() => (addPlayGroupOpen = true)}
		/>
	{/if}
	<Button
		label={m.archive_add_guest()}
		icon={FaIconType.Add}
		onClick={() => (addGuestOpen = true)}
	/>
</div>

<div class="mt-3 mb-4 flex flex-col gap-2">
	{#each players as player (player.playerCode)}
		<ListRow>
			<UserDisplay
				username={player.name}
				card={cardByCode(player.iconCardCode) ?? null}
				size="sm"
			/>
			{#if player.isGuest}
				<span
					role="note"
					class="inline-flex"
					onmouseenter={(e) => tip.showText(m.archive_guest_help(), e)}
					onmouseleave={tip.hide}
				>
					<GuestChip />
				</span>
			{/if}
			<div class="ml-auto flex items-center gap-1">
				{#if player.isGuest}
					<Button
						label={m.archive_edit()}
						icon={FaIconType.Edit}
						hideLabel
						onClick={() =>
							(editGuest = {
								playerCode: player.playerCode,
								name: player.name,
								card: cardByCode(player.iconCardCode) ?? null
							})}
					/>
				{/if}
				<Button
					label={m.archive_logs_remove()}
					icon={FaIconType.Delete}
					danger
					hideLabel
					onClick={() => databaseStore.removeParticipant(recordId, player.playerCode)}
				/>
			</div>
		</ListRow>
	{/each}
</div>

<Modal
	isOpen={addPlayGroupOpen}
	onClose={() => (addPlayGroupOpen = false)}
	title={m.archive_add_play_group()}
	maxWidth="sm"
>
	<div class="flex flex-col gap-2 py-2">
		{#each playGroups as group (group.playerCode)}
			<PickButton class="flex flex-col gap-2" onclick={() => addPlayGroup(group.memberCodes)}>
				<SubjectName subject={{ kind: 'group', name: group.name, iconCardCode: null }} />
				<div class="pl-9.5">
					<SubjectNames
						subjects={group.memberCodes.flatMap((playerCode) => {
							const member = doc && findPlayer(doc, playerCode);
							return member ? [{ ...member, kind: 'player' as const }] : [];
						})}
					/>
				</div>
			</PickButton>
		{/each}
	</div>
</Modal>

<AddPlayerModal
	isOpen={addPlayerOpen}
	onClose={() => (addPlayerOpen = false)}
	candidates={rosterCandidates}
	onAdd={(playerCode) =>
		databaseStore.addParticipant(recordId, { playerCode, name: '', iconCardCode: '' })}
/>

<AddGuestModal
	isOpen={addGuestOpen}
	onClose={() => (addGuestOpen = false)}
	earlier={earlierGuests}
	onAdd={addGuest}
/>

<Modal
	isOpen={editGuest !== null}
	onClose={() => (editGuest = null)}
	title={m.archive_edit_guest()}
	maxWidth="md"
>
	{#if editGuest}
		<div class="py-2">
			<PlayerIdentityForm
				bind:name={editGuest.name}
				bind:card={editGuest.card}
				previewFallback={m.archive_guest()}
			/>
		</div>
	{/if}
	{#snippet footer()}
		{#if editGuest}
			{@const guest = editGuest}
			<div class="flex justify-end">
				<Button
					highlighted
					label={m.common_save()}
					disabled={guest.name.trim() === ''}
					onClick={() => saveGuest({ name: guest.name.trim(), card: guest.card })}
				/>
			</div>
		{/if}
	{/snippet}
</Modal>

<HoverTip {tip} />
