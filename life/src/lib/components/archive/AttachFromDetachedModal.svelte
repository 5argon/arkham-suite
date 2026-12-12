<!--
@component
Attach detached decks to a campaign or standalone in two steps: pick one of its players, then search,
sort and filter that player's detached decks, tick the ones played here and attach them. They keep
that player. Without players yet it says so instead.
-->
<script lang="ts">
	import {
		Button,
		Checkbox,
		DeckDisplay,
		FaIconType,
		Modal,
		UserDisplay,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode, createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		detachedDecksOf,
		listDecks,
		type DeckSort,
		type ListDeck
	} from '$lib/database/deck-list';
	import type { DatabaseDocument } from '$lib/database/document';
	import type { ResolvedPlayer } from '$lib/database/repository';
	import { LocalFilters } from '$lib/components/archive/list-filters.svelte';
	import { buildDeckFromVersions } from '$lib/components/archive/edit/deck-records';
	import DeckListControls from '$lib/components/decks/DeckListControls.svelte';
	import { DECK_FACETS, type DeckFacet } from '$lib/components/decks/DeckFilterModal.svelte';
	import DeckTable from '$lib/components/decks/DeckTable.svelte';
	import PickButton from '$lib/components/PickButton.svelte';
	import GuestChip from '$lib/components/archive/GuestChip.svelte';

	interface Props {
		isOpen: boolean;
		doc: DatabaseDocument;
		recordId: string;
		/** The record's players, one of whom the decks are picked for. */
		players: ResolvedPlayer[];
		/** A standalone: a deck keeps only its latest version. */
		singleDeck: boolean;
		onClose: () => void;
	}
	let { isOpen, doc, recordId, players, singleDeck, onClose }: Props = $props();

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	/** Whose detached decks are listed; none picked yet shows the players to pick from. */
	let player = $state<ResolvedPlayer | null>(null);
	/** Investigator-only detached decks are plays of their own and are never attached. */
	const countOf = (code: string) =>
		doc.freeDecks.filter((d) => d.ownerCode === code && d.versions.length > 0).length;

	let name = $state('');
	let sort = $state<DeckSort>('date');
	const filters = new LocalFilters<DeckFacet>(DECK_FACETS);

	const all = $derived(
		player
			? detachedDecksOf(doc, new Set([player.playerCode])).filter((d) => d.versions.length > 0)
			: []
	);
	const data = $derived(
		listDecks(all, {
			page: 1,
			pageSize: Number.MAX_SAFE_INTEGER,
			name,
			sort,
			investigators: filters.values('inv'),
			cards: filters.values('card'),
			classes: filters.values('cls')
		})
	);

	let selected = $state(new Set<string>());
	/** The ticked decks of the player, whatever the search and filters hide. */
	const picked = $derived(all.filter((d) => selected.has(d.id)).map((d) => d.id));
	const allShownTicked = $derived(
		data.items.length > 0 && data.items.every((d) => selected.has(d.id))
	);
	function setSelected(ids: string[], on: boolean) {
		const next = new Set(selected);
		for (const id of ids) {
			if (on) next.add(id);
			else next.delete(id);
		}
		selected = next;
	}
	function changePlayer() {
		player = null;
		selected = new Set();
	}

	let viewing = $state.raw<Deck | null>(null);
	function view(d: ListDeck) {
		viewing = buildDeckFromVersions(d.versions, cardResolver, tabooLists);
	}

	function attach() {
		const { attached, trimmed } = databaseStore.attachFreeDecks(recordId, picked, singleDeck);
		if (attached) toast.success(m.archive_attach_detached_done({ count: attached }));
		if (trimmed) toast.error(m.archive_deck_standalone_trimmed());
		onClose();
	}
</script>

<Modal isOpen={isOpen && !player} {onClose} title={m.archive_attach_detached()} maxWidth="sm">
	<div class="flex flex-col gap-2 py-2">
		{#if players.length === 0}
			<p class="text-primary-500 dark:text-primary-400 text-sm">
				{singleDeck ? m.archive_assign_no_players_standalone() : m.archive_assign_no_players()}
			</p>
		{/if}
		{#each players as p (p.playerCode)}
			<PickButton onclick={() => (player = p)}>
				<UserDisplay username={p.name} card={cardByCode(p.iconCardCode) ?? null} size="sm" />
				{#if p.isGuest}<GuestChip />{/if}
				<span class="text-primary-500 dark:text-primary-400 ml-auto text-sm">
					{m.archive_attach_detached_count({ count: countOf(p.playerCode) })}
				</span>
			</PickButton>
		{/each}
	</div>
</Modal>

<Modal isOpen={isOpen && !!player} {onClose} title={m.archive_attach_detached()} maxWidth="xl">
	<!-- A fixed height, so filtering never resizes the dialog. -->
	<div class="flex h-[65vh] flex-col gap-4 overflow-y-auto pb-2 text-sm text-black dark:text-white">
		{#if player}
			<div class="flex flex-wrap items-center gap-2">
				<UserDisplay
					username={player.name}
					card={cardByCode(player.iconCardCode) ?? null}
					size="sm"
				/>
				{#if player.isGuest}<GuestChip />{/if}
				<Button label={m.archive_attach_change_player()} onClick={changePlayer} />
			</div>
		{/if}
		{#if all.length === 0}
			<p class="text-primary-500 dark:text-primary-400 py-6 text-center">
				{m.archive_attach_detached_empty()}
			</p>
		{:else}
			<DeckListControls
				{name}
				onName={(v) => (name = v)}
				onClearName={() => (name = '')}
				{sort}
				onSort={(v) => (sort = v)}
				{filters}
				options={data.options}
			/>

			{#if data.items.length === 0}
				<p class="text-primary-500 dark:text-primary-400 py-6 text-center">
					{m.decks_page_no_match()}
				</p>
			{:else}
				<div>
					<Checkbox
						label={m.archive_attach_detached_select_shown()}
						checked={allShownTicked}
						onChange={() =>
							setSelected(
								data.items.map((d) => d.id),
								!allShownTicked
							)}
					/>
				</div>
				<DeckTable
					decks={data.items}
					onView={view}
					selectable
					{selected}
					onToggle={(id, on) => setSelected([id], on)}
					inBox
				/>
			{/if}
		{/if}
	</div>
	{#snippet footer()}
		<div class="flex justify-end gap-2">
			<Button label={m.common_cancel()} onClick={onClose} />
			<Button
				label={m.archive_attach_detached_confirm({ count: picked.length })}
				icon={FaIconType.Import}
				highlighted
				disabled={picked.length === 0}
				onClick={attach}
			/>
		</div>
	{/snippet}
</Modal>

<Modal
	isOpen={viewing !== null}
	onClose={() => (viewing = null)}
	title={m.decks_page_view()}
	maxWidth="full"
>
	{#if viewing}
		<DeckDisplay deck={viewing} {cardResolver} mode="campaign" />
	{/if}
</Modal>
