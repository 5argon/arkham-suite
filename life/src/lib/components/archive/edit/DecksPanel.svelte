<!--
@component
A record's decks: imported upgrade chains, or an investigator without a deck, added with the face
(original or parallel) each side was played with. Each shows its owner and, for a standalone, its
Standalone Mode XP tier; a multi-handed solo numbers each deck's hand. A campaign's deck records the
trauma and fate its investigator ended the campaign with.
-->
<script lang="ts">
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import {
		Button,
		DeckBanner,
		DeckDisplay,
		FaIconType,
		FormLabelWithHelp,
		getToastContext,
		ImportDecksModal,
		Modal,
		SectionSeparator,
		UserDisplay
	} from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import FreeDeckReplaceModal from '$lib/components/decks/FreeDeckReplaceModal.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		freeDeckMatches,
		hasFreeDeckMatch,
		inheritedOwners,
		type FreeDeckMatches
	} from '$lib/database/deck-identity';
	import type { DeckInvestigator, DeckVersion } from '$lib/database/document';
	import type { ResolvedDeck, ResolvedPlayer } from '$lib/database/repository';
	import GuestChip from '../GuestChip.svelte';
	import AddInvestigatorModal, { type AddedInvestigator } from './AddInvestigatorModal.svelte';
	import DeckFateModal from './DeckFateModal.svelte';
	import { fateLabel } from '$lib/campaign/decks/deck-fate-label';
	import { effectiveFate, investigatorLimits } from '$lib/campaign/decks/deck-fate-card';
	import { deckPreview, importedVersions, standaloneDeckXp } from './deck-records';

	interface Props {
		recordId: string;
		decks: ResolvedDeck[];
		players: ResolvedPlayer[];
		/** Standalone: one deck, no upgrades. */
		singleDeck: boolean;
		/** Multi-handed solo: number each deck's hand. */
		showHands: boolean;
	}
	let { recordId, decks, players, singleDeck, showHands }: Props = $props();

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	const previews = $derived(
		new Map(decks.map((d) => [d.id, deckPreview(d, cardResolver, tabooLists)]))
	);

	let showImportModal = $state(false);
	// Bumped after the close transition to remount a fresh import modal (bumping on open skips its fade).
	let importModalKey = $state(0);
	function closeImportModal() {
		showImportModal = false;
		setTimeout(() => importModalKey++, 250);
	}
	/** A deck about to join the record; `chain` is every version, to find it among free decks. */
	interface Incoming {
		investigator: DeckInvestigator;
		versions: DeckVersion[];
		chain: DeckVersion[];
	}
	/** Decks waiting on the question of which free decks they replace. */
	let pending = $state<{
		decks: Incoming[];
		matches: FreeDeckMatches[];
		confirmLabel: string;
	} | null>(null);

	/** Add the decks, first asking about the free decks that may record the same plays. */
	function addToRecord(decks: Incoming[], confirmLabel: string) {
		const doc = databaseStore.doc;
		if (!doc || decks.length === 0) return;
		const matches = freeDeckMatches(
			doc,
			decks.map((d) => ({ investigator: d.investigator, versions: d.chain }))
		);
		if (hasFreeDeckMatch(matches)) pending = { decks, matches, confirmLabel };
		else commit(decks, matches, new Set());
	}
	/** A replaced free deck's owner carries over to the deck that replaces it. */
	function commit(decks: Incoming[], matches: FreeDeckMatches[], replaced: Set<string>) {
		const owners = inheritedOwners(matches, replaced);
		decks.forEach((d, i) =>
			databaseStore.addDeck(recordId, {
				ownerCode: owners[i],
				investigator: d.investigator,
				versions: d.versions
			})
		);
		databaseStore.removeFreeDecks([...replaced]);
	}

	function confirmPending(replaced: Set<string>) {
		if (!pending) return;
		const { decks, matches } = pending;
		pending = null;
		commit(decks, matches, replaced);
	}

	function importDecks(imported: Deck[]) {
		closeImportModal();
		const decks = imported.map((deck) => {
			const { investigator, versions, chain, trimmed } = importedVersions(deck, singleDeck);
			if (trimmed) toast.error(m.archive_deck_standalone_trimmed());
			return { investigator, versions, chain };
		});
		addToRecord(decks, m.archive_import_decks());
	}

	let addInvestigatorOpen = $state(false);
	function addInvestigators(added: AddedInvestigator[]) {
		addInvestigatorOpen = false;
		addToRecord(
			added.map((a) => ({ investigator: a.investigator, versions: [], chain: [] })),
			m.archive_logs_add()
		);
	}

	let assignOwnerDeck = $state<ResolvedDeck | null>(null);
	function assignOwner(ownerCode: string | null) {
		if (assignOwnerDeck) databaseStore.assignDeckOwner(recordId, assignOwnerDeck.id, ownerCode);
		assignOwnerDeck = null;
	}
	const assignLabel = (deck: ResolvedDeck) =>
		deck.versions.length ? m.archive_assign_owner() : m.archive_assign_player();

	function setHand(deckId: string, raw: string) {
		const n = Math.floor(Number(raw));
		databaseStore.assignDeckHand(
			recordId,
			deckId,
			Number.isFinite(n) && n >= 1 ? Math.min(n, 4) : null
		);
	}

	/** The deck whose trauma and fate are being recorded. */
	let fateDeckId = $state<string | null>(null);
	const fateDeck = $derived(decks.find((d) => d.id === fateDeckId) ?? null);
	const investigatorName = (deck: ResolvedDeck) =>
		cardByCode(deck.investigator.investigatorCode)?.name ?? deck.investigator.investigatorCode;

	/** The deck whose contents are shown in the deck modal. */
	let openDeck = $state<Deck | null>(null);

	const tip = new HoverTipState();
</script>

<SectionSeparator title={m.archive_tab_decks()} />

<div class="mt-4">
	<div class="mb-4 flex flex-wrap gap-3">
		{#each decks as deckRow (deckRow.id)}
			{@const deck = previews.get(deckRow.id)}
			{@const deckLess = deckRow.versions.length === 0}
			{@const fate = singleDeck ? null : effectiveFate(deckRow.fate, deckRow.investigator)}
			<div class="flex flex-col items-center gap-2">
				{#if deck}
					<DeckBanner
						{deck}
						{cardResolver}
						mode="campaign"
						onClick={deckLess ? undefined : () => (openDeck = deck)}
					/>
				{:else}
					<div
						class="border-primary-300 dark:border-primary-600 flex h-20 w-32 items-center justify-center rounded border p-2 text-center text-xs font-semibold text-black dark:text-white"
					>
						{cardByCode(deckRow.investigator.investigatorCode)?.name ??
							deckRow.investigator.investigatorCode}
					</div>
				{/if}

				{#if singleDeck && !deckLess}
					{@const xp = standaloneDeckXp(deckRow.versions)}
					{#if xp?.tier}
						<span
							class="bg-secondary-100 text-secondary-800 dark:bg-secondary-900/40 dark:text-secondary-200 inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold"
							role="note"
							onmouseenter={(e) => tip.showText(m.archive_deck_xp_title({ xp: xp.total }), e)}
							onmouseleave={tip.hide}
						>
							{xp.tier.label}
						</span>
					{:else if xp}
						<span
							class="inline-flex items-center rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800 dark:bg-red-900/40 dark:text-red-200"
							role="note"
							onmouseenter={(e) => tip.showText(m.archive_deck_xp_over_title(), e)}
							onmouseleave={tip.hide}
						>
							⚠ {m.archive_deck_xp_over({ xp: xp.total })}
						</span>
					{/if}
				{/if}

				{#if deckRow.owner}
					<UserDisplay
						username={deckRow.owner.name}
						card={cardByCode(deckRow.owner.iconCardCode) ?? null}
						size="sm"
					/>
				{:else}
					<span
						class="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
					>
						⚠ {m.archive_deck_no_owner()}
					</span>
				{/if}

				{#if showHands}
					<label
						class="text-primary-700 dark:text-primary-300 flex items-center gap-1 text-xs font-semibold"
					>
						{m.archive_deck_hand()}
						<input
							type="number"
							min="1"
							max="4"
							value={deckRow.hand ?? ''}
							onchange={(e) => setHand(deckRow.id, e.currentTarget.value)}
							class="border-primary-300 dark:border-primary-600 bg-primary-50 dark:bg-primary-800 w-12 rounded border px-1.5 py-0.5 text-center text-black dark:text-white"
						/>
					</label>
				{/if}

				{#if fate}
					<span class="text-primary-700 dark:text-primary-300 text-xs font-semibold">
						{fateLabel(fate)}
					</span>
				{/if}

				<div class="flex gap-1">
					<Button
						label={assignLabel(deckRow)}
						icon={FaIconType.Investigator}
						onClick={() => (assignOwnerDeck = deckRow)}
					/>
					{#if !singleDeck}
						<Button
							label={m.archive_deck_fate()}
							icon={FaIconType.Health}
							hideLabel
							onClick={() => (fateDeckId = deckRow.id)}
						/>
					{/if}
					<Button
						label={m.archive_logs_remove()}
						icon={FaIconType.Delete}
						danger
						hideLabel
						onClick={() => databaseStore.removeDeck(recordId, deckRow.id)}
					/>
				</div>
			</div>
		{/each}
	</div>

	<div class="flex flex-wrap gap-2">
		<FormLabelWithHelp label={m.archive_import_decks()} disableClick>
			<Button
				label={m.archive_import_decks()}
				icon={FaIconType.Import}
				onClick={() => (showImportModal = true)}
			/>
		</FormLabelWithHelp>
		<FormLabelWithHelp label={m.archive_add_investigator()} disableClick>
			<Button
				label={m.archive_add_investigator()}
				icon={FaIconType.Investigator}
				onClick={() => (addInvestigatorOpen = true)}
			/>
		</FormLabelWithHelp>
	</div>
</div>

{#key importModalKey}
	<ImportDecksModal
		{cardResolver}
		taboos={tabooLists}
		confirmButtonText={m.archive_import_decks()}
		isOpen={showImportModal}
		onClose={closeImportModal}
		onConfirm={importDecks}
		previewMode="campaign"
		deckFiles
	/>
{/key}

<Modal
	isOpen={assignOwnerDeck !== null}
	onClose={() => (assignOwnerDeck = null)}
	title={assignOwnerDeck ? assignLabel(assignOwnerDeck) : ''}
	maxWidth="sm"
>
	<div class="flex flex-col gap-2 py-2">
		<PickButton class="text-sm text-black dark:text-white" onclick={() => assignOwner(null)}>
			{m.archive_deck_no_owner()}
		</PickButton>
		{#each players as player (player.playerCode)}
			<PickButton onclick={() => assignOwner(player.playerCode)}>
				<UserDisplay
					username={player.name}
					card={cardByCode(player.iconCardCode) ?? null}
					size="sm"
				/>
				{#if player.isGuest}<GuestChip />{/if}
			</PickButton>
		{/each}
	</div>
</Modal>

<DeckFateModal
	isOpen={fateDeck !== null}
	name={fateDeck ? investigatorName(fateDeck) : ''}
	fate={fateDeck?.fate}
	limits={fateDeck ? investigatorLimits(fateDeck.investigator) : { health: null, sanity: null }}
	onChange={(fate) => fateDeck && databaseStore.setDeckFate(recordId, fateDeck.id, fate)}
	onClose={() => (fateDeckId = null)}
/>

<AddInvestigatorModal
	isOpen={addInvestigatorOpen}
	help={m.archive_add_investigator_help()}
	onClose={() => (addInvestigatorOpen = false)}
	onAdd={addInvestigators}
/>

{#if pending}
	<FreeDeckReplaceModal
		matches={pending.matches}
		confirmLabel={pending.confirmLabel}
		onConfirm={confirmPending}
		onCancel={() => (pending = null)}
	/>
{/if}

<Modal
	isOpen={openDeck !== null}
	onClose={() => (openDeck = null)}
	title={m.archive_tab_decks()}
	maxWidth="full"
>
	{#if openDeck}
		<DeckDisplay deck={openDeck} {cardResolver} mode="campaign" />
	{/if}
</Modal>

<HoverTip {tip} />
