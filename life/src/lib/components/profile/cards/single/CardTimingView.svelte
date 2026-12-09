<!-- @component When a player card left or joined the decks that ran it: the count (opening its decks), how much XP the decks had spent by then, and the decks it left or joined with that XP. -->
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
		bands,
		movedLabel,
		empty,
		chartLabel,
		at,
		listTitle,
		campaigns
	}: {
		/** The decks it left or joined. */
		moved: DeckHistoryEntry[];
		/** `moved` by XP band. */
		bands: DeckHistoryEntry[][];
		movedLabel: string;
		/** Shown when there is nothing to count. */
		empty: string;
		chartLabel: string;
		/** Beside a deck of `moved`: when it happened. */
		at: (deck: DeckHistoryEntry) => string;
		listTitle: string;
		campaigns: boolean;
	} = $props();

	const modal = new DecksModalState();
	const columns = $derived(
		bands.map((list, i) => ({
			id: String(i),
			label: bandLabel(i),
			value: list.length,
			detail: m.cards_single_decks_count({ count: list.length })
		}))
	);
</script>

{#if moved.length}
	<div class="space-y-5">
		<div class="flex flex-col items-center gap-1">
			{#if modal.available}
				<DecksButton
					class="text-black dark:text-white"
					label="{movedLabel}: {moved.length}"
					{modal}
					content={() => ({
						title: movedLabel,
						summary: m.cards_single_decks_count({ count: moved.length }),
						decks: { listed: moved, hidden: 0, campaigns, investigatorLinks: false }
					})}><span class={BIG_NUMBER.lg}>{moved.length}</span></DecksButton
				>
			{:else}
				<span class={BIG_NUMBER.lg}>{moved.length}</span>
			{/if}
			<span class="text-primary-600 dark:text-primary-300 text-sm">{movedLabel}</span>
		</div>
		<div>
			<SectionLabel variant="heading" align="center">{chartLabel}</SectionLabel>
			<ColumnChart {columns} wide />
		</div>
		<div>
			<SectionLabel variant="heading">{listTitle}</SectionLabel>
			<CappedList items={moved} limit={5} modalTitle={listTitle} modalWidth="lg">
				{#snippet list(shown)}
					<DeckRows decks={shown} {campaigns} figure={at} investigatorLinks={false} />
				{/snippet}
			</CappedList>
		</div>
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{empty}</WidgetEmpty>
{/if}
