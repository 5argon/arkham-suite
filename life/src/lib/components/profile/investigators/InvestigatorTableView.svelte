<!-- @component Every investigator played as a table that re-sorts by decks, record (while campaigns show), XP or last play. -->
<script lang="ts">
	import { recordText, winRate, winRateText } from '$lib/campaign/decks/play-record';
	import { cardByCode } from '$lib/card-data';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import {
		CappedList,
		FinishDate,
		InvestigatorPortrait,
		WidgetEmpty,
		WidgetTable,
		classTone,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		careers,
		campaigns
	}: {
		careers: InvestigatorCareer[];
		/** Show what comes from campaign records (wins, endings); off while campaigns are hidden. */
		campaigns: boolean;
	} = $props();

	type SortKey = 'decks' | 'wins' | 'rate' | 'xp' | 'recent';
	/** `record` sorts go with the record columns. */
	const SORTS: { key: SortKey; label: () => string; record?: true }[] = [
		{ key: 'decks', label: m.investigators_sort_decks },
		{ key: 'wins', label: m.investigators_sort_wins, record: true },
		{ key: 'rate', label: m.investigators_sort_rate, record: true },
		{ key: 'xp', label: m.investigators_sort_xp },
		{ key: 'recent', label: m.investigators_sort_recent }
	];
	const sorts = $derived(SORTS.filter((s) => campaigns || !s.record));
	const VALUE: Record<SortKey, (c: InvestigatorCareer) => number> = {
		decks: (c) => c.decks,
		wins: (c) => c.record.wins.total,
		// A rate over one play ranks under the same rate over many.
		rate: (c) => (winRate(c.record) ?? -1) + c.record.plays.total / 1000,
		xp: (c) => c.xp,
		recent: (c) => c.lastPlayed ?? 0
	};

	let sort = $state<SortKey>('decks');
	const sorted = $derived(
		[...careers].sort((a, b) => VALUE[sort](b) - VALUE[sort](a) || b.decks - a.decks)
	);

	const ctx = getProfileContext();
	const dates = profileDates();
	const number = `${widgetTableCell} text-right tabular-nums text-black dark:text-white`;
</script>

{#if careers.length}
	<div class="mb-3 flex flex-wrap items-center gap-1.5 text-xs">
		<span class="text-primary-500">{m.investigators_sort_by()}</span>
		{#each sorts as s (s.key)}
			<button
				type="button"
				onclick={() => (sort = s.key)}
				aria-pressed={sort === s.key}
				class="cursor-pointer rounded-full px-2.5 py-1 font-semibold {sort === s.key
					? 'bg-secondary-500 text-white'
					: 'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 hover:opacity-80'}"
			>
				{s.label()}
			</button>
		{/each}
	</div>
	<CappedList items={sorted} limit={10} modalTitle={m.framework_label_investigator_table()}>
		{#snippet list(items)}
			<WidgetTable
				columns={[
					{ label: m.investigators_col_investigator() },
					{ label: m.investigators_col_decks(), align: 'right' },
					...(campaigns
						? [
								{ label: m.investigators_col_record(), align: 'right' as const },
								{ label: m.investigators_col_win_rate(), align: 'right' as const }
							]
						: []),
					{ label: m.investigators_col_xp(), align: 'right' },
					...(dates.shown
						? [{ label: m.investigators_col_last_played(), align: 'right' as const }]
						: [])
				]}
				rows={items}
				key={(c) => c.code}
			>
				{#snippet row(c)}
					{@const card = cardByCode(c.code)}
					{@const href = `${ctx.base}/investigators/${investigatorSlug(c.code)}`}
					<td class={widgetTableCell}>
						<div class="flex items-center gap-2.5">
							<InvestigatorPortrait code={c.code} {href} size="h-9 w-9" />
							<div class="min-w-0">
								<a
									{href}
									class="{classTone(c.cls).text} block truncate font-semibold hover:underline"
								>
									{card?.name ?? c.code}
								</a>
								<p class="text-primary-500 truncate text-xs">{card?.subname ?? ''}</p>
							</div>
						</div>
					</td>
					<td class="{number} align-middle">{c.decks}</td>
					{#if campaigns}
						<td class="{number} align-middle whitespace-nowrap">{recordText(c.record)}</td>
						<td class="{number} align-middle font-semibold">{winRateText(c.record)}</td>
					{/if}
					<td class="{number} align-middle">{c.xp}</td>
					{#if dates.shown}
						<td class="{widgetTableCell} text-right align-middle"
							><FinishDate ms={c.lastPlayed} /></td
						>
					{/if}
				{/snippet}
			</WidgetTable>
		{/snippet}
	</CappedList>
{:else}
	<WidgetEmpty>{m.investigators_empty()}</WidgetEmpty>
{/if}
