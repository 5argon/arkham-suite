<!--
@component
A record's decks: imported upgrade chains, or an investigator without a deck, added with the face
(original or parallel) each side was played with. Each shows its owner and, for a standalone, its
Standalone Mode XP tier; a multi-handed solo numbers each deck's hand.
-->
<script lang="ts">
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import {
		Button,
		CardForm,
		CardLine,
		DeckBanner,
		DeckDisplay,
		FaIconType,
		FormLabelWithHelp,
		getToastContext,
		ImportDecksModal,
		Modal,
		RadioButtons,
		SectionSeparator,
		UserDisplay
	} from '@5argon/arkham-life-ui';
	import { card, type Card, type Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, createCardResolver, getAllCards, loadAllTabooLists } from '$lib/card-data';
	import PickButton from '$lib/components/PickButton.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import type { ResolvedDeck, ResolvedPlayer } from '$lib/database/repository';
	import GuestChip from '../GuestChip.svelte';
	import { deckPreview, importedVersions, standaloneDeckXp } from './deck-records';
	import {
		pickInvestigator,
		pickedInvestigator,
		type InvestigatorPick,
		type InvestigatorSide
	} from './investigator-pick';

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
	const investigatorCards = getAllCards().filter(card.deckbuildingInvestigatorCardsFilter);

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
	function importDecks(imported: Deck[]) {
		closeImportModal();
		for (const deck of imported) {
			const { investigator, versions, trimmed } = importedVersions(deck, singleDeck);
			if (trimmed) toast.error(m.archive_deck_standalone_trimmed());
			databaseStore.addDeck(recordId, { investigator, versions });
		}
	}

	let addInvestigatorOpen = $state(false);
	/** The investigators to add, each with the faces chosen for it. */
	let picks = $state<InvestigatorPick[]>([]);
	function closeAddInvestigator() {
		addInvestigatorOpen = false;
		picks = [];
	}
	/** Either printing of an investigator picks the same investigator, once. */
	function addPick(picked: Card) {
		const next = pickInvestigator(picked);
		if (!picks.some((p) => p.code === next.code)) picks = [...picks, next];
	}
	function setFace(i: number, face: 'front' | 'back', side: InvestigatorSide) {
		picks = picks.map((p, j) => (j === i ? { ...p, [face]: side } : p));
	}
	function addInvestigators() {
		for (const pick of picks) {
			databaseStore.addDeck(recordId, { investigator: pickedInvestigator(pick), versions: [] });
		}
		closeAddInvestigator();
	}
	const sideChoices = [
		{ value: 'original' as const, label: m.archive_add_investigator_original() },
		{ value: 'parallel' as const, label: m.archive_add_investigator_parallel() }
	];

	let assignOwnerDeck = $state<ResolvedDeck | null>(null);
	function assignOwner(ownerUid: string | null) {
		if (assignOwnerDeck) databaseStore.assignDeckOwner(recordId, assignOwnerDeck.id, ownerUid);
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

				<div class="flex gap-1">
					<Button
						label={assignLabel(deckRow)}
						icon={FaIconType.Investigator}
						onClick={() => (assignOwnerDeck = deckRow)}
					/>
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
		{#each players as player (player.uid)}
			<PickButton onclick={() => assignOwner(player.uid)}>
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

<Modal
	isOpen={addInvestigatorOpen}
	onClose={closeAddInvestigator}
	title={m.archive_add_investigator()}
	maxWidth="lg"
>
	<!-- Room for the search results, which would otherwise be clipped by the modal body. -->
	<div class="flex min-h-[28rem] flex-col gap-4 pb-4">
		<p class="text-primary-500 dark:text-primary-400 text-sm">
			{m.archive_add_investigator_help()}
		</p>
		<CardForm
			cards={investigatorCards}
			filter={card.deckbuildingInvestigatorCardsFilter}
			label={m.archive_add_investigator_search()}
			onSelect={addPick}
		/>
		{#if picks.length}
			<ul class="space-y-2">
				{#each picks as pick, i (pick.code)}
					{@const shown = cardByCode(
						pick.parallel && pick.front === 'parallel' ? pick.parallel : pick.code
					)}
					<li
						class="border-primary-200 dark:border-primary-700 flex flex-wrap items-end gap-x-4 gap-y-2 rounded border p-2"
					>
						{#if shown}<div class="self-center"><CardLine card={shown} hideQuantity /></div>{/if}
						{#if pick.parallel}
							<RadioButtons
								label={m.archive_add_investigator_front()}
								size="text"
								choices={sideChoices}
								selectedValue={pick.front}
								onChange={(side) => setFace(i, 'front', side)}
							/>
							<RadioButtons
								label={m.archive_add_investigator_back()}
								size="text"
								choices={sideChoices}
								selectedValue={pick.back}
								onChange={(side) => setFace(i, 'back', side)}
							/>
						{/if}
						<div class="ml-auto self-center">
							<Button
								label={m.archive_logs_remove()}
								icon={FaIconType.Delete}
								danger
								hideLabel
								onClick={() => (picks = picks.filter((_, j) => j !== i))}
							/>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
	{#snippet footer()}
		<div class="flex justify-end">
			<Button
				label={m.archive_logs_add()}
				highlighted
				disabled={picks.length === 0}
				onClick={addInvestigators}
			/>
		</div>
	{/snippet}
</Modal>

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
