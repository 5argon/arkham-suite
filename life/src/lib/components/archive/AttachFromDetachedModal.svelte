<!--
@component
Attach detached decks to a campaign or standalone: pick whose detached decks to look through (players
and No Player), search, sort and filter them, tick the ones played here and attach them. Each keeps
its player when they play in the record, and has none otherwise.
-->
<script lang="ts">
	import {
		Button,
		Checkbox,
		DeckDisplay,
		FaIconType,
		Modal,
		getToastContext
	} from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { createCardResolver, loadAllTabooLists } from '$lib/card-data';
	import { databaseStore } from '$lib/database/database.svelte';
	import {
		detachedDecksOf,
		listDecks,
		type DeckSort,
		type ListDeck
	} from '$lib/database/deck-list';
	import { allPlayers, type DatabaseDocument } from '$lib/database/document';
	import { LocalFilters } from '$lib/components/archive/list-filters.svelte';
	import { buildDeckFromVersions } from '$lib/components/archive/edit/deck-records';
	import DeckListControls from '$lib/components/decks/DeckListControls.svelte';
	import { DECK_FACETS, type DeckFacet } from '$lib/components/decks/DeckFilterModal.svelte';
	import DeckTable from '$lib/components/decks/DeckTable.svelte';

	interface Props {
		isOpen: boolean;
		doc: DatabaseDocument;
		recordId: string;
		/** Who plays in the record; their decks start ticked in the list of whose decks to show. */
		playing: string[];
		/** A standalone: a deck keeps only its latest version. */
		singleDeck: boolean;
		onClose: () => void;
	}
	let { isOpen, doc, recordId, playing, singleDeck, onClose }: Props = $props();

	const toast = getToastContext();
	const cardResolver = createCardResolver();
	const tabooLists = loadAllTabooLists();

	/** Whose detached decks can be shown: every player with one, then No Player when it has some. */
	const owners = $derived.by(() => {
		const count = new Map<string | null, number>();
		for (const d of doc.freeDecks) count.set(d.ownerCode, (count.get(d.ownerCode) ?? 0) + 1);
		const players = allPlayers(doc)
			.filter((p) => count.has(p.playerCode))
			.map((p) => ({ code: p.playerCode as string | null, name: p.name }));
		const none = count.has(null) ? [{ code: null, name: m.decks_no_player() }] : [];
		return [...players, ...none].map((o) => ({ ...o, count: count.get(o.code) ?? 0 }));
	});
	/** Starts on the players of this record who have detached decks, else on everyone's. */
	let shown = $state(
		((): Set<string | null> => {
			const own = owners.filter((o) => o.code && playing.includes(o.code)).map((o) => o.code);
			return new Set(own.length ? own : owners.map((o) => o.code));
		})()
	);
	function toggleOwner(code: string | null) {
		const next = new Set(shown);
		if (next.has(code)) next.delete(code);
		else next.add(code);
		shown = next;
	}

	let name = $state('');
	let sort = $state<DeckSort>('date');
	const filters = new LocalFilters<DeckFacet>(DECK_FACETS);

	const all = $derived(detachedDecksOf(doc, shown));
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
	/** The ticked decks of the owners shown, whatever the search and filters hide. */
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

<Modal {isOpen} {onClose} title={m.archive_attach_detached()} maxWidth="xl">
	<!-- A fixed height, so filtering never resizes the dialog. -->
	<div class="flex h-[65vh] flex-col gap-4 overflow-y-auto py-2 text-sm text-black dark:text-white">
		<p>{m.archive_attach_detached_note()}</p>
		{#if owners.length === 0}
			<p class="text-primary-500 dark:text-primary-400 py-6 text-center">
				{m.archive_attach_detached_empty()}
			</p>
		{:else}
			<section class="flex flex-col gap-2">
				<h3 class="text-primary-800 dark:text-primary-200 font-semibold">
					{m.archive_attach_detached_owners()}
				</h3>
				<div class="flex flex-wrap gap-2">
					{#each owners as o (o.code ?? '')}
						<Checkbox
							label={`${o.name} (${o.count})`}
							checked={shown.has(o.code)}
							onChange={() => toggleOwner(o.code)}
						/>
					{/each}
				</div>
			</section>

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
					{all.length ? m.decks_page_no_match() : m.archive_attach_detached_empty()}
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
					showOwner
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
