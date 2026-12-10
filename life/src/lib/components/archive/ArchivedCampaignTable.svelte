<!--
@component
The Campaign Archive as a table, one line per campaign. The first column stays while the rest scroll
sideways: the tick while selecting, the campaign's badge and the play's name, which opens it (while
selecting it only flips the tick, as anywhere on the line does). Then the campaign, its ending,
difficulty, start and finish, the investigators, the player count, who played, a mark for an
attached photo and the campaign log.
-->
<script lang="ts">
	import {
		CardSquare,
		Checkbox,
		FaIcon,
		FaIconType,
		UserDisplay
	} from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { campaignPaletteStyle } from '$lib/components/campaign/campaign-identity';
	import PlayerCount from '$lib/components/campaign/PlayerCount.svelte';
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
	import {
		Chip,
		DifficultyCoin,
		HoverTip,
		HoverTipState
	} from '$lib/components/profile/_primitives';
	import type { ListCampaign } from '$lib/database/archive-list';
	import { campaignName } from '$lib/database/record-names';
	import * as m from '$lib/paraglide/messages.js';
	import CampaignLogButton from '$lib/components/campaign/log-sheet/CampaignLogButton.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { findRecord } from '$lib/database/document';
	import ArchiveOutcome from './ArchiveOutcome.svelte';
	import type { TableSelection } from './ArchiveListView.svelte';
	import { campaignOutcome } from './record-outcome';
	import { soloLabel } from './solo-label';

	let { campaigns, sel }: { campaigns: ListCampaign[]; sel: TableSelection } = $props();

	const tip = new HoverTipState();

	function clickRow(e: MouseEvent, id: string) {
		if (sel.selectionMode && clickFlipsTick(e)) sel.toggle(id, !sel.selected.has(id));
	}

	const th = TABLE_HEAD;
	const cell = TABLE_CELL;
	const stay = TABLE_STAY;
</script>

<ListTable>
	{#snippet head()}
		<th class="{th} {stay}">{m.archive_table_name()}</th>
		<th class={th}>{m.archive_table_campaign()}</th>
		<th class="{th} text-center">{m.shared_outcome()}</th>
		<th class={th}>{m.archive_table_difficulty()}</th>
		<th class={th}>{m.archive_table_started()}</th>
		<th class={th}>{m.archive_table_finished()}</th>
		<th class={th}>{m.archive_table_investigators()}</th>
		<th class={th}>{m.archive_table_player_count()}</th>
		<th class={th}>{m.archive_table_players()}</th>
		<th class="{th} text-center">{m.archive_photo()}</th>
		<th class={th}>{m.archive_table_log()}</th>
	{/snippet}
	{#each campaigns as c (c.id)}
		{@const ticked = sel.selected.has(c.id)}
		{@const name = campaignName(c.campaignCode) || m.archive_campaign_unspecified()}
		{@const style = campaignPaletteStyle(c.campaignCode)}
		{@const solo = soloLabel(c.soloType, c.soloHands)}
		{@const full = databaseStore.doc ? findRecord(databaseStore.doc, c.id) : undefined}
		<!-- The tick is the keyboard's way to select; this only widens where a pointer can. -->
		<tr
			class={[
				TABLE_ROW,
				sel.selectionMode && 'cursor-pointer',
				sel.selectionMode && ticked && TABLE_ROW_TICKED
			]}
			onclick={(e) => clickRow(e, c.id)}
		>
			<td
				class={[
					cell,
					TABLE_STAY_CELL,
					'max-w-52 sm:max-w-80',
					sel.selectionMode && ticked && TABLE_STAY_TICKED
				]}
			>
				<div class="flex min-w-0 items-center gap-2">
					{#if sel.selectionMode}
						<Checkbox
							small
							hideLabel
							label={m.archive_table_select()}
							checked={ticked}
							onChange={() => sel.toggle(c.id, !ticked)}
						/>
					{/if}
					<CampaignBadge campaignCode={c.campaignCode} size="sm" />
					{#if sel.selectionMode}
						<span class="min-w-0 truncate font-semibold">{c.title || name}</span>
					{:else}
						<a
							href="/archive/edit?id={c.id}"
							class="min-w-0 truncate font-semibold text-inherit no-underline hover:underline"
							>{c.title || name}</a
						>
					{/if}
					{#if c.draft}
						<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
							{m.common_draft_badge()}
						</Chip>
					{/if}
				</div>
			</td>
			<td
				class="{cell} {style
					? 'font-semibold text-(--campaign-text-light) dark:text-(--campaign-text-dark)'
					: 'text-primary-500 dark:text-primary-400'}"
				{style}
			>
				{name}
			</td>
			<td class="{cell} text-center">
				<ArchiveOutcome
					look={campaignOutcome(c.outcome, c.reachedBestWin)}
					noneLabel={m.shared_outcome_none()}
					{tip}
				/>
			</td>
			<td class={cell}>
				<span class="flex items-center gap-1.5">
					<DifficultyCoin difficulty={c.difficulty} size="size-4" />
					{difficultyLabel(c.difficulty)}
				</span>
			</td>
			<td class="{cell} tabular-nums">{formatFinishDate(c.startDate)}</td>
			<td class="{cell} tabular-nums">{formatFinishDate(c.finishDate)}</td>
			<td class={cell}>
				<span class="flex gap-1">
					{#each c.decks as deck (deck.id)}
						<!-- An absent parallel front is often '' rather than null. -->
						{@const card = cardByCode(deck.alternateFrontCode || deck.investigatorCode)}
						{#if card}<CardSquare {card} small />{/if}
					{/each}
				</span>
			</td>
			<td class={cell}>
				{#if solo}
					{solo}
				{:else if c.playerCount}
					<PlayerCount players={c.playerCount} {tip} />
				{/if}
			</td>
			<td class={cell}>
				<span class="flex items-center gap-x-3">
					{#each c.players as p (p.playerCode)}
						<UserDisplay
							username={p.name}
							card={cardByCode(p.iconCardCode) ?? null}
							size="sm"
							guest={p.isGuest}
						/>
					{/each}
				</span>
			</td>
			<td class="{cell} text-center">
				{#if c.hasPhoto}
					<span role="img" aria-label={m.archive_photo()}>
						<FaIcon icon={FaIconType.Photo} class="text-primary-500 dark:text-primary-400" />
					</span>
				{/if}
			</td>
			<td class={cell}>
				{#if full}<CampaignLogButton record={full} iconOnly />{/if}
			</td>
		</tr>
	{/each}
</ListTable>

<HoverTip {tip} />
