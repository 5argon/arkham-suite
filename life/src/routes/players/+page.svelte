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
		checkPlayerCode,
		freeDecksOf,
		otherPlayers,
		pastGuests,
		subProfileCodes,
		type LocalPlayer,
		type PastGuest
	} from '$lib/database/document';
	import { playerCardsOnly } from '$lib/features';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import ListRow from '$lib/components/ListRow.svelte';
	import StarredPlayerList from '$lib/components/StarredPlayerList.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import PlayerCodeField from '$lib/components/PlayerCodeField.svelte';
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

	const guests = $derived(databaseStore.doc ? pastGuests(databaseStore.doc) : []);
	function promote(playerCode: string) {
		const player = databaseStore.promoteGuest(playerCode);
		if (!player) return;
		// A new player is not starred, so the starred-only view would hide them.
		showAllPlayers = true;
		toast.success(m.players_guest_promoted({ name: player.name }));
	}

	/** The roster member being edited, or a new player (player code null). `code` is the field. */
	let identity = $state<{
		playerCode: string | null;
		code: string;
		name: string;
		card: Card | null;
	} | null>(null);
	/** Null while a new player's field is blank: they get a new code. */
	const identityCheck = $derived(
		identity && (identity.playerCode || identity.code.trim())
			? checkPlayerCode(databaseStore.doc, identity.code, identity.playerCode ?? undefined)
			: null
	);
	function saveIdentity({ name, card }: { name: string; card: Card | null }) {
		if (!identity || (identityCheck && !identityCheck.ok)) return;
		if (identity.playerCode) {
			let playerCode = identity.playerCode;
			if (identityCheck?.ok && identityCheck.playerCode !== playerCode) {
				if (!databaseStore.changePlayerCode(playerCode, identityCheck.playerCode)) return;
				playerCode = identityCheck.playerCode;
			}
			databaseStore.updatePlayer(playerCode, {
				name,
				...(card ? { iconCardCode: card.code } : {})
			});
		} else {
			databaseStore.addPlayer({
				name,
				iconCardCode: card?.code,
				playerCode: identityCheck?.ok ? identityCheck.playerCode : undefined
			});
			// A new player is not starred, so the starred-only view would hide them.
			showAllPlayers = true;
		}
		identity = null;
	}
	const editPlayer = (p: LocalPlayer) =>
		(identity = {
			playerCode: p.playerCode,
			code: p.playerCode,
			name: p.name,
			card: cardByCode(p.iconCardCode) ?? null
		});

	/** The guest whose player code is being changed. */
	let guestCode = $state<(PastGuest & { code: string }) | null>(null);
	const guestCheck = $derived(
		guestCode ? checkPlayerCode(databaseStore.doc, guestCode.code, guestCode.playerCode) : null
	);
	function saveGuestCode() {
		if (!guestCode || !guestCheck?.ok) return;
		if (databaseStore.changePlayerCode(guestCode.playerCode, guestCheck.playerCode))
			toast.success(m.players_code_changed({ name: guestCode.name, code: guestCheck.playerCode }));
		guestCode = null;
	}

	let showAllPlayers = $state(false);
	let removeTarget = $state<LocalPlayer | null>(null);
	let groupDraft = $state<PlayGroupDraft | null>(null);
	let subProfilesDraft = $state<SubProfilesDraft | null>(null);
	let removeGroupTarget = $state<{ playerCode: string; name: string } | null>(null);

	const ownerSubProfiles = $derived(
		owner ? databaseStore.profileSubjects(owner.playerCode).slice(1) : []
	);
	const editSubProfiles = ({ playerCode, name }: LocalPlayer) => {
		if (databaseStore.doc)
			subProfilesDraft = {
				playerCode,
				name,
				picked: subProfileCodes(databaseStore.doc, playerCode)
			};
	};

	function submitGroup({ playerCode, name, memberCodes }: PlayGroupDraft) {
		if (playerCode) databaseStore.updatePlayGroup(playerCode, { name, memberCodes });
		else databaseStore.createPlayGroup({ name, memberCodes });
		groupDraft = null;
	}
</script>

<svelte:head>
	<title>{m.players_page_title()}</title>
</svelte:head>

{#snippet rowActions(
	playerCode: string,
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
				onClick={() => databaseStore.setPlayerStarred(playerCode, !starred)}
			/>
		{/if}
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
							>{m.players_your_code()}</span
						>
						<span class="font-mono text-lg text-black dark:text-white">{owner.playerCode}</span>
					</div>
					<div class="ml-auto flex flex-wrap gap-2">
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
							{@const [subject, ...subProfiles] = databaseStore.profileSubjects(p.playerCode)}
							{#if subject}
								<SubjectRow {subject} {subProfiles}>
									{#snippet actions()}
										{@render rowActions(
											p.playerCode,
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
				onClick={() =>
					(identity = { playerCode: null, code: '', name: '', card: randomPlayerCard() })}
			/>

			<SectionSeparator title={m.players_groups()} />
			<HelpParagraph>{m.players_groups_help()}</HelpParagraph>

			<div class="mb-4 flex flex-col gap-2">
				{#each playGroups as g (g.playerCode)}
					{@const [subject] = databaseStore.profileSubjects(g.playerCode)}
					{#if subject}
						<SubjectRow {subject}>
							{#snippet actions()}
								{@render rowActions(
									g.playerCode,
									() =>
										(groupDraft = {
											playerCode: g.playerCode,
											name: g.name,
											memberCodes: [...g.memberCodes]
										}),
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
				onClick={() => (groupDraft = { playerCode: null, name: '', memberCodes: [] })}
			/>

			<!-- Guests come only from campaigns and standalones, which a player-cards-only build has none of. -->
			{#if !playerCardsOnly}
				<SectionSeparator title={m.players_guests()} />
				<HelpParagraph>{m.players_guests_help()}</HelpParagraph>
				{#if guests.length}
					<div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
						{#each guests as g (g.playerCode)}
							<ListRow dense>
								<div class="flex min-w-0 flex-1 flex-col gap-0.5">
									<UserDisplay
										username={g.name}
										card={cardByCode(g.iconCardCode) ?? null}
										size="sm"
									/>
									<span class="text-primary-600 dark:text-primary-300 pl-9.5 font-mono text-xs"
										>{g.playerCode}</span
									>
								</div>
								<Button
									label={m.players_guest_change_code()}
									icon={FaIconType.Edit}
									hideLabel
									onClick={() => (guestCode = { ...g, code: g.playerCode })}
								/>
								<Button
									label={m.players_guest_promote()}
									icon={FaIconType.ArrowUpAdd}
									hideLabel
									onClick={() => promote(g.playerCode)}
								/>
							</ListRow>
						{/each}
					</div>
				{:else}
					<p class="text-primary-500 dark:text-primary-400 text-sm">{m.players_guests_empty()}</p>
				{/if}
			{/if}
		{/if}
	</DatabaseGate>
</MarginFull>

<Modal
	isOpen={identity !== null}
	onClose={() => (identity = null)}
	title={identity?.playerCode ? m.players_edit() : m.players_add()}
	maxWidth="md"
>
	{#if identity}
		<div class="py-2">
			<PlayerIdentityForm
				bind:name={identity.name}
				bind:card={identity.card}
				namePlaceholder={identity.playerCode ? undefined : m.players_name_placeholder()}
				submitLabel={identity.playerCode ? m.common_save() : m.players_add_submit()}
				canSubmit={identityCheck === null || identityCheck.ok}
				onSubmit={saveIdentity}
			>
				<PlayerCodeField
					label={identity.playerCode ? m.players_code() : m.players_code_optional()}
					bind:value={identity.code}
					placeholder={identity.playerCode ? undefined : m.players_code_blank_new()}
					check={identityCheck}
					current={identity.playerCode ?? undefined}
					changeNote={m.players_code_change_note()}
				/>
			</PlayerIdentityForm>
		</div>
	{/if}
</Modal>

<Modal
	isOpen={guestCode !== null}
	onClose={() => (guestCode = null)}
	title={m.players_guest_change_code()}
	maxWidth="md"
>
	{#if guestCode}
		<div class="flex flex-col gap-3 py-2">
			<UserDisplay username={guestCode.name} card={cardByCode(guestCode.iconCardCode) ?? null} />
			<PlayerCodeField label={m.players_code()} bind:value={guestCode.code} check={guestCheck} />
			<Button
				highlighted
				label={m.common_save()}
				disabled={!guestCheck?.ok}
				onClick={saveGuestCode}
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
		if (removeTarget) databaseStore.removePlayer(removeTarget.playerCode);
		removeTarget = null;
	}}
	onCancel={() => (removeTarget = null)}
>
	{m.players_remove_confirm({ name: removeTarget?.name ?? '' })}
	{#if !playerCardsOnly}
		<p class="mt-2">{m.players_remove_to_guests()}</p>
	{/if}
	{#if removeTarget && databaseStore.doc}
		{@const freeDecks = freeDecksOf(databaseStore.doc, removeTarget.playerCode).length}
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
	onSubmit={({ playerCode, picked }) => {
		databaseStore.setSubProfiles(playerCode, picked);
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
		if (removeGroupTarget) databaseStore.removePlayGroup(removeGroupTarget.playerCode);
		removeGroupTarget = null;
	}}
	onCancel={() => (removeGroupTarget = null)}
>
	{m.players_group_remove_confirm({ name: removeGroupTarget?.name ?? '' })}
</ConfirmModal>
