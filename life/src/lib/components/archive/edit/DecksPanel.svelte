<!--
@component
A record's decks: imported upgrade chains, or an investigator without a deck, added with the face
(original or parallel) each side was played with. Each shows its owner and, for a standalone, its
Standalone Mode XP tier; a multi-handed solo numbers each deck's hand. A campaign's deck records the
trauma its investigator ended the campaign with, and whether they were killed, driven insane or
devoured, and shows their Earned Story Assets/Weaknesses box.
-->
<script lang="ts">
	import { HoverTip, HoverTipState } from '$lib/components/profile/_primitives';
	import {
		Button,
		DeckBanner,
		DeckDisplay,
		FaIcon,
		FaIconType,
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
	import AttachDetachedDecksModal from '$lib/components/archive/AttachDetachedDecksModal.svelte';
	import AttachFromDetachedModal from '$lib/components/archive/AttachFromDetachedModal.svelte';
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
	import DeckTraumaModal from './DeckTraumaModal.svelte';
	import EarnedStoryBox from './EarnedStoryBox.svelte';
	import EarnedStoryModal from './EarnedStoryModal.svelte';
	import EpicDeckModal from './EpicDeckModal.svelte';
	import HandPicker from './HandPicker.svelte';
	import { epicOf } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { carriedExperience, deckExperience, takenOutBefore } from '$lib/campaign/epic/epic';
	import TraumaLine from '$lib/components/campaign/TraumaLine.svelte';
	import { effectiveTrauma, investigatorLimits } from '$lib/campaign/decks/deck-trauma-card';
	import { earnedStoryBox, storyCardEdits } from '$lib/campaign/records/story-cards';
	import { deckPreview, importedVersions, standaloneDeckXp } from './deck-records';
	import type { StoryLog } from './types';

	interface Props {
		recordId: string;
		decks: ResolvedDeck[];
		players: ResolvedPlayer[];
		/** Standalone: one deck, no upgrades. */
		singleDeck: boolean;
		/** Multi-handed solo: number each deck's hand. */
		showHands: boolean;
		/** The log the Earned Story Assets/Weaknesses boxes are kept in; absent without boxes. */
		story?: StoryLog;
		/** The only investigators to add without a deck (an MLA run's season), shown to pick from. */
		investigatorChoices?: string[];
	}
	let { recordId, decks, players, singleDeck, showHands, story, investigatorChoices }: Props =
		$props();

	const storyEdits = $derived(storyCardEdits(story?.logs ?? []));
	/** The deck whose box is open to edit. */
	let storyDeckId = $state<string | null>(null);
	const storyDeck = $derived(decks.find((d) => d.id === storyDeckId) ?? null);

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
			decks.map((d) => ({
				investigator: d.investigator,
				versions: d.chain
			}))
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
			if (trimmed) toast.info(m.archive_deck_standalone_trimmed());
			return { investigator, versions, chain };
		});
		addToRecord(decks, m.archive_import_decks());
	}

	let addInvestigatorOpen = $state(false);
	/** A remembered investigator is a play of its own: detached entries of the same investigator
	 *  count other plays, so nothing is asked. */
	function addInvestigators(added: AddedInvestigator[]) {
		addInvestigatorOpen = false;
		for (const a of added)
			databaseStore.addDeck(recordId, {
				ownerCode: null,
				investigator: a.investigator,
				versions: []
			});
	}

	let assignOwnerDeck = $state<ResolvedDeck | null>(null);
	function assignOwner(ownerCode: string | null) {
		if (assignOwnerDeck) databaseStore.assignDeckOwner(recordId, assignOwnerDeck.id, ownerCode);
		assignOwnerDeck = null;
	}
	const assignLabel = (deck: ResolvedDeck) =>
		deck.versions.length ? m.archive_assign_owner() : m.archive_assign_player();

	/** The deck whose trauma, death and insanity are being recorded. */
	let traumaDeckId = $state<string | null>(null);
	const traumaDeck = $derived(decks.find((d) => d.id === traumaDeckId) ?? null);
	const investigatorName = (deck: ResolvedDeck) =>
		cardByCode(deck.investigator.investigatorCode)?.name ?? deck.investigator.investigatorCode;

	/** The campaign is in an Epic Campaign: each deck says whether its investigator carried on. */
	const inEpic = $derived(
		!singleDeck && !!databaseStore.doc && !!epicOf(databaseStore.doc, recordId)
	);
	/** The experience a deck's investigator earned here, their run's total so far when they carried on
	 *  from the campaign before, and an earlier campaign that took them out. */
	function epicStatus(deck: ResolvedDeck) {
		const doc = databaseStore.doc;
		const campaign = doc?.campaigns.find((c) => c.id === recordId);
		const stored = campaign?.decks.find((d) => d.id === deck.id);
		if (!doc || !campaign || !stored) return null;
		const step = { campaign, deck: stored };
		const xp = deckExperience(stored);
		const carried = carriedExperience(doc, step);
		return {
			xp,
			total: carried === null ? null : carried + xp,
			takenOut: takenOutBefore(doc, step)
		};
	}
	/** The deck whose Epic Campaign Mode details are open. */
	let epicDeckId = $state<string | null>(null);
	const epicDeck = $derived(decks.find((d) => d.id === epicDeckId) ?? null);

	/** The deck whose contents are shown in the deck modal. */
	let openDeck = $state<Deck | null>(null);

	let attachOpen = $state(false);
	// Bumped after the close transition to remount a fresh attach modal, as the import modal does.
	let attachKey = $state(0);
	function closeAttach() {
		attachOpen = false;
		setTimeout(() => attachKey++, 250);
	}

	/** The deck whose removal asks whether to keep it on No Player or delete it. */
	let removing = $state<ResolvedDeck | null>(null);

	function removeChosen(keep: boolean) {
		const deck = removing;
		removing = null;
		if (!deck) return;
		if (keep) {
			databaseStore.detachDeck(recordId, deck.id);
			toast.success(m.archive_remove_deck_moved());
		} else {
			databaseStore.removeDeck(recordId, deck.id);
			toast.success(m.archive_remove_deck_deleted());
		}
	}

	const tip = new HoverTipState();
</script>

{#snippet removeDeck(deck: ResolvedDeck)}
	<div class="flex justify-end">
		<Button
			label={m.archive_remove_deck()}
			icon={FaIconType.Delete}
			danger
			hideLabel
			onClick={() => (removing = deck)}
		/>
	</div>
{/snippet}

<SectionSeparator title={m.archive_tab_decks()} />

<div class="mt-4">
	<div class="flex flex-wrap gap-2">
		<Button
			label={m.archive_import_decks()}
			icon={FaIconType.Import}
			onClick={() => (showImportModal = true)}
		/>
		<Button
			label={m.archive_attach_detached()}
			icon={FaIconType.Import}
			onClick={() => (attachOpen = true)}
		/>
		<Button
			label={m.archive_add_investigator()}
			icon={FaIconType.Investigator}
			onClick={() => (addInvestigatorOpen = true)}
		/>
	</div>

	<!-- Top-aligned: a deck whose player's line is shorter keeps its own height. -->
	<div class="mt-4 flex flex-wrap items-start gap-3">
		{#each decks as deckRow (deckRow.id)}
			{@const deck = previews.get(deckRow.id)}
			{@const deckLess = deckRow.versions.length === 0}
			{@const trauma = singleDeck ? null : effectiveTrauma(deckRow.trauma, deckRow.investigator)}
			<div class="flex flex-col items-center gap-2">
				<!-- Removing the deck sits on the deck itself, apart from the player's buttons below. -->
				{#if deck}
					<DeckBanner
						{deck}
						{cardResolver}
						mode="campaign"
						onClick={deckLess ? undefined : () => (openDeck = deck)}
					>
						{#snippet footer()}
							{@render removeDeck(deckRow)}
						{/snippet}
					</DeckBanner>
				{:else}
					<div
						class="border-primary-300 dark:border-primary-600 flex w-32 flex-col rounded border text-center text-xs font-semibold text-black dark:text-white"
					>
						<div class="flex h-20 items-center justify-center p-2">
							{cardByCode(deckRow.investigator.investigatorCode)?.name ??
								deckRow.investigator.investigatorCode}
						</div>
						<div class="border-t-primary-400/20 border-t bg-white/20 px-2 py-1 dark:bg-black/20">
							{@render removeDeck(deckRow)}
						</div>
					</div>
				{/if}

				<!-- As wide as the deck and no wider: the player and what acts on them on the left, what is
				     recorded about the deck on the right, on lines of their own when they don't fit on one. An
				     epic campaign's experience is a line below. -->
				<div
					class={[
						'flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-between',
						deck && 'w-0 min-w-full'
					]}
				>
					<div class="flex min-w-0 items-center gap-2">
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
						<div class="flex shrink-0 gap-1">
							<Button
								label={assignLabel(deckRow)}
								icon={FaIconType.Investigator}
								hideLabel={!!deckRow.owner}
								onClick={() => (assignOwnerDeck = deckRow)}
							/>
							{#if deckRow.owner}
								<Button
									label={m.archive_remove_player()}
									icon={FaIconType.Clear}
									hideLabel
									onClick={() => databaseStore.assignDeckOwner(recordId, deckRow.id, null)}
								/>
							{/if}
						</div>
					</div>

					<div class="flex items-center gap-3">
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
						{#if showHands}
							<HandPicker
								hand={deckRow.hand}
								onChange={(hand) => databaseStore.assignDeckHand(recordId, deckRow.id, hand)}
							/>
						{/if}
						{#if !singleDeck}
							<div class="flex items-center gap-2">
								{#if trauma}
									<span class="text-primary-700 dark:text-primary-300 text-xs font-semibold">
										<TraumaLine {trauma} />
									</span>
								{/if}
								<Button
									label={m.archive_deck_trauma()}
									icon={FaIconType.Health}
									hideLabel
									onClick={() => (traumaDeckId = deckRow.id)}
								/>
							</div>
						{/if}
					</div>

					{#if inEpic}
						{@const status = epicStatus(deckRow)}
						{#if status}
							<div
								class="flex basis-full flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:justify-end"
							>
								<!-- Opens the deck's experience to edit, and the rarely needed "a new one" switch. -->
								<button
									type="button"
									class="text-primary-700 dark:text-primary-300 flex cursor-pointer flex-wrap items-center justify-center gap-x-1 text-center text-xs font-semibold hover:underline"
									onclick={() => (epicDeckId = deckRow.id)}
								>
									<span class="shrink-0"><FaIcon icon={FaIconType.EpicCampaignMode} /></span>
									<span>{m.archive_epic_xp({ xp: status.xp })}</span>
									{#if status.total !== null}
										<span>· {m.archive_epic_continued_total({ xp: status.total })}</span>
									{/if}
									<span class="shrink-0"><FaIcon icon={FaIconType.Edit} /></span>
								</button>
								{#if status.takenOut}
									<span
										class="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200"
									>
										⚠ {m.archive_epic_taken_out({
											campaign: campaignName(status.takenOut.campaignCode)
										})}
									</span>
								{/if}
							</div>
						{/if}
					{/if}
				</div>

				{#if story}
					<div class={[deck && 'w-0 min-w-full']}>
						<EarnedStoryBox
							entries={earnedStoryBox(story.campaignCode, deckRow, storyEdits.get(deckRow.id))}
							onOpen={() => (storyDeckId = deckRow.id)}
						/>
					</div>
				{/if}
			</div>
		{/each}
	</div>
</div>

{#if story}
	<EarnedStoryModal deck={storyDeck} {story} onClose={() => (storyDeckId = null)} />
{/if}

{#if databaseStore.doc}
	{#key attachKey}
		<AttachFromDetachedModal
			isOpen={attachOpen}
			doc={databaseStore.doc}
			{recordId}
			{players}
			{singleDeck}
			onClose={closeAttach}
		/>
	{/key}
{/if}

<Modal
	isOpen={removing !== null}
	onClose={() => (removing = null)}
	title={m.archive_remove_deck()}
	maxWidth="sm"
>
	<p class="py-2 text-sm text-black dark:text-white">
		{removing && !removing.versions.length
			? m.archive_remove_deck_body_investigator_only()
			: m.archive_remove_deck_body()}
	</p>
	{#snippet footer()}
		<div class="flex flex-wrap justify-end gap-2">
			<Button label={m.common_cancel()} onClick={() => (removing = null)} />
			<Button
				label={m.archive_remove_deck_delete()}
				icon={FaIconType.Delete}
				danger
				onClick={() => removeChosen(false)}
			/>
			<!-- An investigator-only deck has no decklist to keep on No Player. -->
			{#if removing?.versions.length}
				<Button
					label={m.archive_remove_deck_to_no_player()}
					highlighted
					onClick={() => removeChosen(true)}
				/>
			{/if}
		</div>
	{/snippet}
</Modal>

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
		{#if players.length === 0}
			<p class="text-primary-500 dark:text-primary-400 text-sm">
				{singleDeck ? m.archive_assign_no_players_standalone() : m.archive_assign_no_players()}
			</p>
		{/if}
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

<DeckTraumaModal
	isOpen={traumaDeck !== null}
	name={traumaDeck ? investigatorName(traumaDeck) : ''}
	trauma={traumaDeck?.trauma}
	limits={traumaDeck ? investigatorLimits(traumaDeck.investigator) : { health: null, sanity: null }}
	onChange={(trauma) => traumaDeck && databaseStore.setDeckTrauma(recordId, traumaDeck.id, trauma)}
	onClose={() => (traumaDeckId = null)}
/>

<EpicDeckModal
	{recordId}
	deckId={epicDeck?.id ?? null}
	investigatorName={epicDeck ? investigatorName(epicDeck) : ''}
	onClose={() => (epicDeckId = null)}
/>

<AddInvestigatorModal
	isOpen={addInvestigatorOpen}
	help={investigatorChoices ? m.archive_mla_investigator_help() : m.archive_add_investigator_help()}
	choices={investigatorChoices}
	onClose={() => (addInvestigatorOpen = false)}
	onAdd={addInvestigators}
/>

{#if pending}
	<AttachDetachedDecksModal
		matches={pending.matches}
		confirmLabel={pending.confirmLabel}
		onConfirm={confirmPending}
		into={singleDeck ? 'standalone' : 'campaign'}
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
