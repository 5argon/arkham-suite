<!--
@component
The Standalone Archive as a table, one line per standalone. The first column stays while the rest
scroll sideways: the tick while selecting, the scenario's set icon and the play's name, which opens
it (while selecting it only flips the tick, as anywhere on the line does). Then the scenario, where
it comes from, the Standalone Mode result, difficulty, date, the investigators, the player count and
a mark for an attached photo. An MLA run that breaks its season's rules has a warning mark by its
name.
-->
<script lang="ts">
	import { CardSquare, Checkbox, FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { mlaSeasonShort } from '$lib/campaign/mla/mla-rounds';
	import { majorLeagueArkham } from '$lib/features';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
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
		HoverTipState,
		ScenarioSetIcon
	} from '$lib/components/profile/_primitives';
	import type { ListStandalone } from '$lib/database/standalone-list';
	import * as m from '$lib/paraglide/messages.js';
	import ArchiveOutcome from './ArchiveOutcome.svelte';
	import type { TableSelection } from './ArchiveListView.svelte';
	import { standaloneOutcome } from './record-outcome';
	import { soloLabel } from './solo-label';
	import { standaloneSourceLabel } from './standalone-labels';

	let { standalones, sel }: { standalones: ListStandalone[]; sel: TableSelection } = $props();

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
		<th class={th}>{m.archive_table_scenario()}</th>
		<th class={th}>{m.archive_table_source()}</th>
		<th class="{th} text-center">{m.shared_outcome()}</th>
		<th class={th}>{m.archive_table_difficulty()}</th>
		<th class={th}>{m.archive_table_date()}</th>
		<th class={th}>{m.archive_table_investigators()}</th>
		<th class={th}>{m.archive_table_player_count()}</th>
		<th class="{th} text-center">{m.archive_table_photo()}</th>
	{/snippet}
	{#each standalones as s (s.id)}
		{@const ticked = sel.selected.has(s.id)}
		{@const solo = soloLabel(s.soloType, s.soloHands)}
		<!-- The tick is the keyboard's way to select; this only widens where a pointer can. -->
		<tr
			class={[
				TABLE_ROW,
				sel.selectionMode && 'cursor-pointer',
				sel.selectionMode && ticked && TABLE_ROW_TICKED
			]}
			onclick={(e) => clickRow(e, s.id)}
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
							onChange={() => sel.toggle(s.id, !ticked)}
						/>
					{/if}
					<span
						class="text-primary-600 dark:text-primary-300 inline-flex w-6 shrink-0 justify-center text-lg leading-none"
					>
						<ScenarioSetIcon scenarioId={s.scenario} />
					</span>
					{#if sel.selectionMode}
						<span class="min-w-0 truncate font-semibold">{s.title || s.scenarioName}</span>
					{:else}
						<a
							href="/archive/edit?id={s.id}"
							class="min-w-0 truncate font-semibold text-inherit no-underline hover:underline"
							>{s.title || s.scenarioName}</a
						>
					{/if}
					{#if s.draft}
						<Chip class="bg-yellow-200 text-yellow-900 dark:bg-yellow-700 dark:text-yellow-100">
							{m.common_draft_badge()}
						</Chip>
					{/if}
					{#if majorLeagueArkham && s.mlaSeason !== null}
						<Chip>{m.archive_mla_badge({ season: mlaSeasonShort(s.mlaSeason) })}</Chip>
						{#if s.mlaBreaksRules}
							<span
								role="img"
								aria-label={m.archive_mla_list_breaks_rules()}
								class="flex shrink-0 cursor-default text-amber-600 dark:text-amber-400"
								onmouseenter={(e) => tip.showText(m.archive_mla_list_breaks_rules(), e)}
								onmouseleave={tip.hide}
							>
								<FaIcon icon={FaIconType.NoticeError} />
							</span>
						{/if}
					{/if}
				</div>
			</td>
			<td class={cell}>{s.scenarioName}</td>
			<td class="{cell} text-primary-500 dark:text-primary-400">
				{standaloneSourceLabel(s.source)}
			</td>
			<td class="{cell} text-center">
				<ArchiveOutcome
					look={standaloneOutcome(s.verdict)}
					noneLabel={m.shared_outcome_none()}
					{tip}
				/>
			</td>
			<td class={cell}>
				<span class="flex items-center gap-1.5">
					<DifficultyCoin difficulty={s.difficulty} size="size-4" />
					{difficultyLabel(s.difficulty)}
				</span>
			</td>
			<td class="{cell} tabular-nums">{formatFinishDate(s.finishDate)}</td>
			<td class={cell}>
				<span class="flex gap-1">
					{#each s.decks as deck (deck.id)}
						{@const card = cardByCode(deck.investigatorCode)}
						{#if card}<CardSquare {card} small />{/if}
					{/each}
				</span>
			</td>
			<td class={cell}>
				{#if solo}
					{solo}
				{:else if s.playerCount}
					<PlayerCount players={s.playerCount} {tip} />
				{/if}
			</td>
			<td class="{cell} text-center">
				{#if s.hasPhoto}
					<span role="img" aria-label={m.archive_table_photo()}>
						<FaIcon icon={FaIconType.Photo} class="text-primary-500 dark:text-primary-400" />
					</span>
				{/if}
			</td>
		</tr>
	{/each}
</ListTable>

<HoverTip {tip} />
