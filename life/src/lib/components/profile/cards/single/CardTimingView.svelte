<!-- @component When a player card left or joined the decks that ran it: the two counts (each opening its decks), how much XP the decks had spent by then, and the decks it left or joined with that XP. -->
<script lang="ts">
	import {
		BIG_NUMBER,
		CappedList,
		ColumnChart,
		DeckRows,
		DecksButton,
		DecksModal,
		DecksModalState,
		SectionLabel,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';
	import { bandLabel } from './band-labels';

	let {
		moved,
		stayed,
		bands,
		movedLabel,
		stayedLabel,
		stayedColumn,
		chartLabel,
		/** The column for `stayed`, first or last. */
		stayedFirst,
		at,
		listTitle,
		campaigns
	}: {
		/** The decks it left (or joined after the first version). */
		moved: DeckHistoryEntry[];
		/** The decks it stayed in to the end (or was in from the start). */
		stayed: DeckHistoryEntry[];
		/** `moved` by XP band. */
		bands: DeckHistoryEntry[][];
		movedLabel: string;
		stayedLabel: string;
		/** `stayedLabel` short enough for a column of the chart. */
		stayedColumn: string;
		chartLabel: string;
		stayedFirst: boolean;
		/** Beside a deck of `moved`: when it happened. */
		at: (deck: DeckHistoryEntry) => string;
		listTitle: string;
		campaigns: boolean;
	} = $props();

	const modal = new DecksModalState();
	const total = $derived(moved.length + stayed.length);
	const columns = $derived.by(() => {
		const stay = {
			id: 'stayed',
			label: stayedColumn,
			value: stayed.length,
			detail: m.cards_single_decks_count({ count: stayed.length })
		};
		const moves = bands.map((list, i) => ({
			id: String(i),
			label: bandLabel(i),
			value: list.length,
			detail: m.cards_single_decks_count({ count: list.length })
		}));
		return stayedFirst ? [stay, ...moves] : [...moves, stay];
	});
</script>

{#snippet figure(label: string, decks: DeckHistoryEntry[])}
	<div class="flex flex-col items-center gap-1">
		{#if decks.length && modal.available}
			<DecksButton
				class="text-black dark:text-white"
				label="{label}: {decks.length}"
				{modal}
				content={() => ({
					title: label,
					summary: m.cards_single_decks_count({ count: decks.length }),
					decks: { listed: decks, hidden: 0, campaigns }
				})}><span class={BIG_NUMBER.lg}>{decks.length}</span></DecksButton
			>
		{:else}
			<span class={BIG_NUMBER.lg}>{decks.length}</span>
		{/if}
		<span class="text-primary-600 dark:text-primary-300 text-sm">{label}</span>
	</div>
{/snippet}

{#if total}
	<div class="space-y-5">
		<div class="flex justify-center gap-10">
			{#if stayedFirst}
				{@render figure(stayedLabel, stayed)}{@render figure(movedLabel, moved)}
			{:else}
				{@render figure(movedLabel, moved)}{@render figure(stayedLabel, stayed)}
			{/if}
		</div>
		<div>
			<SectionLabel variant="heading" align="center">{chartLabel}</SectionLabel>
			<ColumnChart {columns} />
		</div>
		{#if moved.length}
			<div>
				<SectionLabel variant="heading">{listTitle}</SectionLabel>
				<CappedList items={moved} limit={5} modalTitle={listTitle} modalWidth="lg">
					{#snippet list(shown)}
						<DeckRows decks={shown} {campaigns} figure={at} />
					{/snippet}
				</CappedList>
			</div>
		{/if}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_single_decks_empty()}</WidgetEmpty>
{/if}
