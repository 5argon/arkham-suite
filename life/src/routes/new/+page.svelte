<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		Checkbox,
		HelpParagraph,
		MarginFull,
		PageLead,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import { ALL_TIERS, type DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import PlayerCodeField from '$lib/components/PlayerCodeField.svelte';
	import PlayerIdentityForm from '$lib/components/PlayerIdentityForm.svelte';
	import OpenDatabaseFile from '$lib/components/database/OpenDatabaseFile.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';
	import { randomPlayerCard } from '$lib/card-data';
	import { databaseStore } from '$lib/database/database.svelte';
	import { checkPlayerCode } from '$lib/database/document';

	let name = $state('');
	let selectedCard = $state<Card | null>(randomPlayerCard());
	/** A player code kept from another database; blank makes a new one. Only its shape is checked:
	 *  the open database, if any, is the one being replaced. */
	let playerCode = $state('');
	const codeCheck = $derived(playerCode.trim() ? checkPlayerCode(null, playerCode) : null);
	let busy = $state(false);
	// Seeds ProfileSettings.trackedTiers: only plays on these difficulties count toward stats.
	let trackedTiers = $state<Set<DifficultyTier>>(new Set<DifficultyTier>(['standard', 'hard']));
	function toggleTier(t: DifficultyTier) {
		const next = new Set(trackedTiers);
		if (next.has(t)) next.delete(t);
		else next.add(t);
		trackedTiers = next;
	}

	const canCreate = $derived(
		!busy && selectedCard !== null && trackedTiers.size > 0 && (codeCheck === null || codeCheck.ok)
	);

	/** The new owner, while replacing an open database waits for a yes. */
	let pending = $state<{ name: string; card: Card | null } | null>(null);

	function handleCreate(fields: { name: string; card: Card | null }) {
		if (!canCreate) return;
		if (databaseStore.hasDatabase) pending = fields;
		else void create(fields);
	}

	function confirmPending() {
		const fields = pending;
		pending = null;
		if (fields) void create(fields);
	}

	async function create(fields: { name: string; card: Card | null }) {
		busy = true;
		await databaseStore.createNew(
			{
				name: fields.name,
				iconCardCode: fields.card?.code,
				playerCode: codeCheck?.ok ? codeCheck.playerCode : undefined
			},
			{ trackedTiers: ALL_TIERS.filter((t) => trackedTiers.has(t)) }
		);
		goto('/');
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.database_new_title() })}</title>
</svelte:head>

{#snippet forms()}
	<SectionCard title={m.database_new_create_title()}>
		<PlayerIdentityForm
			bind:name
			bind:card={selectedCard}
			nameLabel={m.database_new_your_name()}
			namePlaceholder={m.database_new_your_name_placeholder()}
			previewFallback={m.database_new_your_name()}
			submitLabel={m.database_new_create_button()}
			canSubmit={canCreate}
			onSubmit={handleCreate}
		>
			<div>
				<PlayerCodeField
					label={m.database_new_code()}
					bind:value={playerCode}
					placeholder={m.players_code_blank_new()}
					check={codeCheck}
				/>
				<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">
					{m.database_new_code_help()}
				</p>
			</div>
			<!-- Difficulties only filter campaigns; a player-cards-only build keeps the default. -->
			{#if !playerCardsOnly}
				<div>
					<p class="text-primary-900 dark:text-primary-100 mb-1 text-sm font-semibold">
						{m.database_new_tiers_title()}
					</p>
					<p class="text-primary-500 dark:text-primary-400 mb-2 text-xs">
						{m.database_new_tiers_help()}
					</p>
					<div class="flex flex-wrap gap-4">
						{#each ALL_TIERS as t (t)}
							<Checkbox
								label={difficultyLabel(t)}
								checked={trackedTiers.has(t)}
								onChange={() => toggleTier(t)}
							/>
						{/each}
					</div>
				</div>
			{/if}
		</PlayerIdentityForm>
	</SectionCard>

	<div class="mt-6">
		<SectionCard title={m.database_new_open_title()}>
			<TextParagraph>{m.database_new_open_body()}</TextParagraph>
			<div class="mt-3">
				<OpenDatabaseFile onOpened={() => goto('/')} confirmReplace disabled={busy} />
			</div>
		</SectionCard>
	</div>
{/snippet}

<MarginFull>
	<PageLead title={m.database_new_title()} description={m.database_new_description()} />

	<!-- The gate holds the forms back until storage has been read: creating earlier would let the
	     late load overwrite the new database. -->
	<DatabaseGate>
		{#snippet empty()}
			{@render forms()}
		{/snippet}
		{#if !busy}
			<HelpParagraph>{m.database_new_already_open()}</HelpParagraph>
		{/if}
		{@render forms()}
	</DatabaseGate>
</MarginFull>

<ConfirmModal
	isOpen={pending !== null}
	title={m.database_replace_title()}
	confirmLabel={m.database_new_create_button()}
	danger
	onConfirm={confirmPending}
	onCancel={() => (pending = null)}
>
	{m.database_new_create_replace_confirm()}
</ConfirmModal>
