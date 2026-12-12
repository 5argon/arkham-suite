<!--
@component
The Decks page as a table, one line per deck. The first column stays while the rest scroll sideways:
the tick while selecting, the investigator's card strip and the deck's name. Then whose it is when
the list mixes people, the investigator,
where it was played (a campaign's or standalone's name opens it), its difficulty and date, its
upgrades and XP, and the buttons to view it and to edit a detached deck. While selecting, a click
anywhere on a line but its links and buttons flips its tick.
-->
<script lang="ts">
	import { Button, CardStrip, Checkbox, FaIconType, UserDisplay } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { deckFrontCode, investigatorName } from '$lib/campaign/decks/card-identity';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { Chip, DifficultyCoin, FinishDate } from '$lib/components/profile/_primitives';
	import type { ListDeck } from '$lib/database/deck-list';
	import { campaignName } from '$lib/database/record-names';
	import { playerCardsOnly } from '$lib/features';
	import * as m from '$lib/paraglide/messages.js';
	import ListTable from '$lib/components/ListTable.svelte';
	import {
		clickFlipsTick,
		TABLE_CELL,
		TABLE_HEAD,
		TABLE_ROW,
		TABLE_ROW_TICKED,
		TABLE_STAY,
		TABLE_STAY_CELL,
		TABLE_STAY_TICKED
	} from '$lib/components/list-table';

	interface Props {
		decks: ListDeck[];
		onView: (deck: ListDeck) => void;
		/** A detached deck's owner and date; no Edit button without it. */
		onEdit?: (deck: ListDeck) => void;
		selectable: boolean;
		selected: Set<string>;
		onToggle: (id: string, on: boolean) => void;
		/** A column of whose each deck is, for a list that mixes people. */
		showOwner?: boolean;
		/** In a box that scrolls on its own (a window), so the heading stays at its top. */
		inBox?: boolean;
	}
	let {
		decks,
		onView,
		onEdit,
		selectable,
		selected,
		onToggle,
		showOwner = false,
		inBox = false
	}: Props = $props();

	function clickRow(e: MouseEvent, d: ListDeck) {
		if (selectable && clickFlipsTick(e)) onToggle(d.id, !selected.has(d.id));
	}

	const th = TABLE_HEAD;
	const cell = TABLE_CELL;
	const stay = TABLE_STAY;
</script>

<ListTable {inBox}>
	{#snippet head()}
		<th class="{th} {stay}">{m.decks_table_deck()}</th>
		{#if showOwner}<th class={th}>{m.decks_table_player()}</th>{/if}
		<th class={th}>{m.decks_table_investigator()}</th>
		<th class={th}>{m.decks_table_played_in()}</th>
		<th class={th}>{m.decks_table_date()}</th>
		<th class="{th} text-right">{m.decks_table_upgrades()}</th>
		<th class="{th} text-right">{m.decks_table_xp()}</th>
		<th class={th}><span class="sr-only">{m.decks_table_actions()}</span></th>
	{/snippet}
	{#each decks as d (d.id)}
		{@const card = cardByCode(deckFrontCode(d.investigator))}
		{@const hasList = d.versions.length > 0}
		<!-- The tick is the keyboard's way to select; this only widens where a pointer can. -->
		<tr
			class={[
				TABLE_ROW,
				selectable && 'cursor-pointer',
				selectable && selected.has(d.id) && TABLE_ROW_TICKED
			]}
			onclick={(e) => clickRow(e, d)}
		>
			<td
				class={[
					cell,
					TABLE_STAY_CELL,
					'max-w-52 sm:max-w-72',
					selectable && selected.has(d.id) && TABLE_STAY_TICKED
				]}
			>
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
					{#if card}<span class="shrink-0 text-2xl leading-none"><CardStrip {card} /></span>{/if}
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
			{#if showOwner}
				<td class={cell}>
					{#if d.owner}
						<UserDisplay
							username={d.owner.name}
							card={cardByCode(d.owner.iconCardCode) ?? null}
							size="sm"
						/>
					{:else}
						<span class="text-primary-600 dark:text-primary-300">{m.decks_no_player()}</span>
					{/if}
				</td>
			{/if}
			<td class={cell}>{investigatorName(d.investigatorCode)}</td>
			<td class={cell}>
				<span class="flex items-center gap-1.5">
					{#if d.record}
						{@const label =
							d.source === 'campaign'
								? d.record.title || campaignName(d.record.campaignCode)
								: `${m.decks_page_source_standalone()} · ${d.record.title}`}
						{#if d.source === 'campaign'}
							<CampaignBadge campaignCode={d.record.campaignCode} size="sm" />
						{/if}
						<!-- A player-cards-only build records no campaigns, so there is no editor to open. -->
						{#if playerCardsOnly}
							<span class="max-w-56 truncate">{label}</span>
						{:else}
							<a
								href="/archive/edit?id={d.record.id}"
								title={d.source === 'campaign'
									? m.decks_page_edit_campaign()
									: m.decks_page_edit_standalone()}
								class="max-w-56 truncate text-inherit no-underline hover:underline">{label}</a
							>
						{/if}
					{:else}
						<span class="text-primary-600 dark:text-primary-300"
							>{m.decks_page_source_detached()}</span
						>
					{/if}
					{#if d.record}
						<DifficultyCoin difficulty={d.record.difficulty as Difficulty} size="size-3.5" />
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
					{#if !d.record && onEdit}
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
</ListTable>
