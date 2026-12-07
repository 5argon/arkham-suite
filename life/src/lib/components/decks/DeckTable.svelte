<!--
@component
The Decks page as a table, one line per deck. The first column stays while the rest scroll sideways:
the tick while selecting, the investigator's card strip and the deck's name. Then the investigator,
where it was played, its difficulty and date, its upgrades and XP, and the buttons to view it and to
edit where it lives. While selecting, a click anywhere on a line but its buttons flips its tick.
-->
<script lang="ts">
	import { Button, CardStrip, Checkbox, FaIconType } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { deckFrontCode, investigatorName } from '$lib/campaign/decks/card-identity';
	import type { DifficultyTier } from '$lib/campaign/profile/profile-settings';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import ComingSoon from '$lib/components/ComingSoon.svelte';
	import { Chip, DifficultyCoin, FinishDate } from '$lib/components/profile/_primitives';
	import type { ListDeck } from '$lib/database/deck-list';
	import { campaignName } from '$lib/database/record-names';
	import { playerCardsOnly } from '$lib/features';
	import * as m from '$lib/paraglide/messages.js';
	import { TABLE_BOX, TABLE_CELL, TABLE_HEAD, TABLE_STAY } from './deck-table';

	interface Props {
		decks: ListDeck[];
		onView: (deck: ListDeck) => void;
		/** A detached deck's owner and date. */
		onEdit: (deck: ListDeck) => void;
		selectable: boolean;
		selected: Set<string>;
		onToggle: (id: string, on: boolean) => void;
	}
	let { decks, onView, onEdit, selectable, selected, onToggle }: Props = $props();

	function clickRow(e: MouseEvent, d: ListDeck) {
		if (!selectable) return;
		if ((e.target as Element).closest('a, button, label, input')) return;
		onToggle(d.id, !selected.has(d.id));
	}

	const head = TABLE_HEAD;
	const cell = TABLE_CELL;
	const stay = TABLE_STAY;
</script>

<div class={TABLE_BOX}>
	<table class="w-full border-collapse">
		<thead class="border-primary-200 dark:border-primary-700 border-b">
			<tr>
				<th class="{head} {stay}">{m.decks_table_deck()}</th>
				<th class={head}>{m.decks_table_investigator()}</th>
				<th class={head}>{m.decks_table_played_in()}</th>
				<th class={head}>{m.decks_table_date()}</th>
				<th class="{head} text-right">{m.decks_table_upgrades()}</th>
				<th class="{head} text-right">{m.decks_table_xp()}</th>
				<th class={head}><span class="sr-only">{m.decks_table_actions()}</span></th>
			</tr>
		</thead>
		<tbody>
			{#each decks as d (d.id)}
				{@const card = cardByCode(deckFrontCode(d.investigator))}
				{@const hasList = d.versions.length > 0}
				<!-- The tick is the keyboard's way to select; this only widens where a pointer can. -->
				<tr
					class={[
						'border-primary-100 dark:border-primary-800 hover:bg-primary-100/60 dark:hover:bg-primary-800/40 border-b last:border-0',
						selectable && 'cursor-pointer',
						selectable && selected.has(d.id) && 'bg-secondary-100/60 dark:bg-secondary-900/30'
					]}
					onclick={(e) => clickRow(e, d)}
				>
					<td class="{cell} {stay} max-w-52 sm:max-w-72">
						<div class="flex min-w-0 items-center gap-2">
							{#if selectable}
								<Checkbox
									small
									hideLabel
									label={m.decks_page_select_deck()}
									checked={selected.has(d.id)}
									onChange={() => onToggle(d.id, !selected.has(d.id))}
								/>
							{/if}
							{#if card}<span class="shrink-0 text-2xl leading-none"><CardStrip {card} /></span
								>{/if}
							{#if hasList}
								<button
									type="button"
									class="min-w-0 cursor-pointer truncate text-left font-semibold hover:underline"
									onclick={() => onView(d)}>{d.name || '—'}</button
								>
							{:else}
								<span class="text-primary-500 min-w-0 truncate italic"
									>{m.decks_page_investigator_only()}</span
								>
							{/if}
						</div>
					</td>
					<td class={cell}>{investigatorName(d.investigatorCode)}</td>
					<td class={cell}>
						<span class="flex items-center gap-1.5">
							{#if d.record && d.source === 'campaign'}
								<CampaignBadge campaignCode={d.record.campaignCode} size="sm" />
								<span class="max-w-56 truncate"
									>{d.record.title || campaignName(d.record.campaignCode)}</span
								>
							{:else if d.record}
								<span class="max-w-56 truncate"
									>{m.decks_page_source_standalone()} · {d.record.title}</span
								>
							{:else}
								<span class="text-primary-600 dark:text-primary-300"
									>{m.decks_page_source_detached()}</span
								>
							{/if}
							{#if d.record}
								<DifficultyCoin tier={d.record.difficulty as DifficultyTier} size="size-3.5" />
							{/if}
							{#if d.record?.draft}
								<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
									{m.common_draft_badge()}
								</Chip>
							{/if}
						</span>
					</td>
					<td class="{cell} tabular-nums">
						{#if d.date != null}<FinishDate ms={d.date} />{:else}<span class="text-primary-500"
								>{m.decks_page_undated()}</span
							>{/if}
					</td>
					<td class="{cell} text-right tabular-nums">{hasList ? d.upgrades : ''}</td>
					<td class="{cell} text-right tabular-nums">{hasList ? d.xp : ''}</td>
					<td class="{cell} text-right">
						<span class="inline-flex gap-1">
							{#if hasList}
								<Button
									label={m.decks_page_view()}
									icon={FaIconType.Magnify}
									hideLabel
									onClick={() => onView(d)}
								/>
							{/if}
							{#if d.record}
								<ComingSoon when={playerCardsOnly}>
									<Button
										label={d.source === 'campaign'
											? m.decks_page_edit_campaign()
											: m.decks_page_edit_standalone()}
										icon={FaIconType.Edit}
										hideLabel
										onClick={`/archive/edit?id=${d.record.id}`}
									/>
								</ComingSoon>
							{:else}
								<Button
									label={m.decks_page_edit()}
									icon={FaIconType.Edit}
									hideLabel
									onClick={() => onEdit(d)}
								/>
							{/if}
						</span>
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>
