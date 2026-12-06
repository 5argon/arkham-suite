<script lang="ts">
	import {
		BackButton,
		BorderedContainer,
		Button,
		FaIconType,
		HelpParagraph,
		MarginFull,
		Modal,
		PageLead,
		SectionSeparator,
		UserDisplay,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, randomPlayerCard } from '$lib/card-data';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		allPlayers,
		freeDecksOf,
		otherPlayers,
		subProfileUids,
		type LocalPlayer
	} from '$lib/database/document';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import PlayerIdentityForm from '$lib/components/PlayerIdentityForm.svelte';
	import SubProfiles from '$lib/components/profiles/SubProfiles.svelte';
	import SubjectRow from '$lib/components/profiles/SubjectRow.svelte';
	import PlayGroupModal, { type PlayGroupDraft } from './PlayGroupModal.svelte';
	import SubProfilesModal, { type SubProfilesDraft } from './SubProfilesModal.svelte';

	const toast = getToastContext();

	const owner = $derived(databaseStore.doc?.owner ?? null);
	const subPlayers = $derived(databaseStore.doc ? otherPlayers(databaseStore.doc) : []);
	const roster = $derived(databaseStore.doc ? allPlayers(databaseStore.doc) : []);
	const playGroups = $derived(databaseStore.doc?.playGroups ?? []);

	async function copyUid(uid: string) {
		try {
			await navigator.clipboard.writeText(uid);
			toast.success(m.players_uid_copied());
		} catch {
			toast.error(m.players_uid_copy_failed());
		}
	}

	/** The roster member being edited, or a new player (uid null). */
	let identity = $state<{ uid: string | null; name: string; card: Card | null } | null>(null);
	function saveIdentity({ name, card }: { name: string; card: Card | null }) {
		if (!identity) return;
		if (identity.uid) {
			databaseStore.updatePlayer(identity.uid, {
				name,
				...(card ? { iconCardCode: card.code } : {})
			});
		} else {
			databaseStore.addPlayer({ name, iconCardCode: card?.code });
			// A new player is not starred, so the starred-only view would hide them.
			showAllPlayers = true;
		}
		identity = null;
	}
	const editPlayer = (p: LocalPlayer) =>
		(identity = { uid: p.uid, name: p.name, card: cardByCode(p.iconCardCode) ?? null });

	let showAllPlayers = $state(false);
	let removeTarget = $state<LocalPlayer | null>(null);
	let groupDraft = $state<PlayGroupDraft | null>(null);
	let subProfilesDraft = $state<SubProfilesDraft | null>(null);
	let removeGroupTarget = $state<{ uid: string; name: string } | null>(null);

	const ownerSubProfiles = $derived(owner ? databaseStore.profileSubjects(owner.uid).slice(1) : []);
	const editSubProfiles = ({ uid, name }: LocalPlayer) => {
		if (databaseStore.doc)
			subProfilesDraft = { uid, name, picked: subProfileUids(databaseStore.doc, uid) };
	};

	function submitGroup({ uid, name, memberUids }: PlayGroupDraft) {
		if (uid) databaseStore.updatePlayGroup(uid, { name, memberUids });
		else databaseStore.createPlayGroup({ name, memberUids });
		groupDraft = null;
	}
</script>

<svelte:head>
	<title>{m.players_page_title()}</title>
</svelte:head>

{#snippet rowActions(
	uid: string,
	onEdit: () => void,
	onRemove?: () => void,
	starred?: boolean,
	onSubProfiles?: () => void
)}
	<div class="flex gap-1">
		{#if starred !== undefined}
			<Button
				label={starred ? m.players_unstar() : m.players_star()}
				icon={FaIconType.Star}
				hideLabel
				highlighted={starred}
				onClick={() => databaseStore.setPlayerStarred(uid, !starred)}
			/>
		{/if}
		<Button
			label={m.players_view_profile()}
			icon={FaIconType.ExternalLink}
			hideLabel
			onClick={`/p/private/${uid}`}
		/>
		<Button
			label={m.players_copy_uid()}
			icon={FaIconType.Export}
			hideLabel
			onClick={() => copyUid(uid)}
		/>
		{#if onSubProfiles}
			<Button
				label={m.players_sub_profiles()}
				icon={FaIconType.Swap}
				hideLabel
				onClick={onSubProfiles}
			/>
		{/if}
		<Button label={m.players_edit()} icon={FaIconType.Edit} hideLabel onClick={onEdit} />
		{#if onRemove}
			<Button
				label={m.players_remove()}
				icon={FaIconType.Delete}
				danger
				hideLabel
				onClick={onRemove}
			/>
		{/if}
	</div>
{/snippet}

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead title={m.players_title()} description={m.players_description()} />

	<DatabaseGate>
		{#if owner}
			<SectionSeparator title={m.players_you()} />
			<BorderedContainer>
				<div class="flex flex-wrap items-center gap-4 p-4">
					<UserDisplay username={owner.name} card={cardByCode(owner.iconCardCode) ?? null} />
					<div class="flex flex-col">
						<span class="text-primary-500 dark:text-primary-400 text-xs"
							>{m.players_your_uid()}</span
						>
						<span class="font-mono text-lg text-black dark:text-white">{owner.uid}</span>
					</div>
					<div class="ml-auto flex flex-wrap gap-2">
						<Button
							label={m.players_view_profile()}
							icon={FaIconType.ExternalLink}
							onClick={`/p/private/${owner.uid}`}
						/>
						<Button
							label={m.players_copy_uid()}
							icon={FaIconType.Export}
							onClick={() => copyUid(owner.uid)}
						/>
						<Button
							label={m.players_sub_profiles()}
							icon={FaIconType.Swap}
							onClick={() => editSubProfiles(owner)}
						/>
						<Button
							label={m.players_edit()}
							icon={FaIconType.Edit}
							onClick={() => editPlayer(owner)}
						/>
					</div>
					{#if ownerSubProfiles.length}
						<div class="w-full"><SubProfiles subjects={ownerSubProfiles} /></div>
					{/if}
				</div>
			</BorderedContainer>
			<HelpParagraph>{m.players_you_help()}</HelpParagraph>
			<HelpParagraph>{m.players_sub_profiles_help()}</HelpParagraph>

			<SectionSeparator title={m.players_others()} />
			<HelpParagraph>{m.players_others_help()}</HelpParagraph>

			<div class="mb-4 flex flex-col gap-2">
				{#if subPlayers.length}
					<StarredPlayerList players={subPlayers} bind:showAll={showAllPlayers}>
						{#snippet row(p)}
							{@const [subject, ...subProfiles] = databaseStore.profileSubjects(p.uid)}
							{#if subject}
								<SubjectRow {subject} {subProfiles}>
									{#snippet actions()}
										{@render rowActions(
											p.uid,
											() => editPlayer(p),
											() => (removeTarget = p),
											!!p.starred,
											() => editSubProfiles(p)
										)}
									{/snippet}
								</SubjectRow>
							{/if}
						{/snippet}
					</StarredPlayerList>
				{:else}
					<p class="text-primary-500 dark:text-primary-400 text-sm">{m.players_others_empty()}</p>
				{/if}
			</div>

			<Button
				label={m.players_add()}
				icon={FaIconType.Add}
				onClick={() => (identity = { uid: null, name: '', card: randomPlayerCard() })}
			/>

			<SectionSeparator title={m.players_groups()} />
			<HelpParagraph>{m.players_groups_help()}</HelpParagraph>

			<div class="mb-4 flex flex-col gap-2">
				{#each playGroups as g (g.uid)}
					{@const [subject] = databaseStore.profileSubjects(g.uid)}
					{#if subject}
						<SubjectRow {subject}>
							{#snippet actions()}
								{@render rowActions(
									g.uid,
									() => (groupDraft = { uid: g.uid, name: g.name, memberUids: [...g.memberUids] }),
									() => (removeGroupTarget = g)
								)}
							{/snippet}
						</SubjectRow>
					{/if}
				{:else}
					<p class="text-primary-500 dark:text-primary-400 text-sm">{m.players_groups_empty()}</p>
				{/each}
			</div>

			<Button
				label={m.players_group_create()}
				icon={FaIconType.Add}
				onClick={() => (groupDraft = { uid: null, name: '', memberUids: [] })}
			/>
		{/if}
	</DatabaseGate>
</MarginFull>

<Modal
	isOpen={identity !== null}
	onClose={() => (identity = null)}
	title={identity?.uid ? m.players_edit() : m.players_add()}
	maxWidth="md"
>
	{#if identity}
		<div class="py-2">
			<PlayerIdentityForm
				bind:name={identity.name}
				bind:card={identity.card}
				namePlaceholder={identity.uid ? undefined : m.players_name_placeholder()}
				submitLabel={identity.uid ? m.common_save() : m.players_add_submit()}
				onSubmit={saveIdentity}
			/>
		</div>
	{/if}
</Modal>

<ConfirmModal
	isOpen={removeTarget !== null}
	title={m.players_remove_title()}
	confirmLabel={m.players_remove()}
	danger
	onConfirm={() => {
		if (removeTarget) databaseStore.removePlayer(removeTarget.uid);
		removeTarget = null;
	}}
	onCancel={() => (removeTarget = null)}
>
	{m.players_remove_confirm({ name: removeTarget?.name ?? '' })}
	{#if removeTarget && databaseStore.doc}
		{@const freeDecks = freeDecksOf(databaseStore.doc, removeTarget.uid).length}
		{#if freeDecks}
			<p class="mt-2">{m.players_remove_detached_decks({ count: freeDecks })}</p>
		{/if}
	{/if}
</ConfirmModal>

<SubProfilesModal
	bind:draft={subProfilesDraft}
	{roster}
	groups={playGroups}
	onClose={() => (subProfilesDraft = null)}
	onSubmit={({ uid, picked }) => {
		databaseStore.setSubProfiles(uid, picked);
		subProfilesDraft = null;
	}}
/>

<PlayGroupModal
	bind:draft={groupDraft}
	{roster}
	onClose={() => (groupDraft = null)}
	onSubmit={submitGroup}
/>

<ConfirmModal
	isOpen={removeGroupTarget !== null}
	title={m.players_group_remove_title()}
	confirmLabel={m.players_remove()}
	danger
	onConfirm={() => {
		if (removeGroupTarget) databaseStore.removePlayGroup(removeGroupTarget.uid);
		removeGroupTarget = null;
	}}
	onCancel={() => (removeGroupTarget = null)}
>
	{m.players_group_remove_confirm({ name: removeGroupTarget?.name ?? '' })}
</ConfirmModal>
