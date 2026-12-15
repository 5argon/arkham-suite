<!-- @component One Major League Arkham round: its MLA runs, the best scores with who played which investigator, and the best points by metric, beside the best ghost scores (the league teams' own) when the profile shows them; the place among the ghost scores opens their ranking with the best run in it, and a seat's card square opens its deck. -->
<script lang="ts">
	import { DeckDisplay, Modal } from '@5argon/arkham-life-ui';
	import type { Deck } from '@5argon/arkham-kohaku';
	import { createCardResolver } from '$lib/card-data';
	import type { MajorLeagueArkhamRound } from '$lib/campaign/mla/major-league-arkham';
	import {
		mlaGhostRanking,
		mlaLeagueBest,
		mlaMetrics,
		type MlaSeatPlayer
	} from '$lib/campaign/mla/mla-rounds';
	import { profileDates } from '$lib/components/profile/_framework/profile-dates';
	import {
		COUNT_ACCENT,
		EVEN_SHARE,
		FinishDate,
		HoverTip,
		HoverTipState,
		SectionLabel,
		STACKED_ONLY,
		StatNumbers,
		WIDE_ONLY,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import MlaSeat from './MlaSeat.svelte';
	import { mlaViewerDeck } from './mla-deck';

	let {
		season,
		match,
		round,
		teams,
		subjectName
	}: {
		season: number;
		match: string;
		round: MajorLeagueArkhamRound | null;
		/** Set the league teams' best beside. */
		teams: boolean;
		/** Names the profile's run among the ghosts' teams. */
		subjectName: string;
	} = $props();

	const tip = new HoverTipState();
	const cardResolver = createCardResolver();
	/** The deck a seat's card square opened, over the ranking when it was opened from there. */
	let viewingDeck = $state.raw<{ title: string; deck: Deck } | null>(null);
	const opener = (player: MlaSeatPlayer) =>
		player.deck
			? () => {
					const deck = player.deck && mlaViewerDeck(player.investigator, player.deck);
					if (deck) viewingDeck = { title: player.name, deck };
				}
			: undefined;
	const STRONG = 'text-black dark:text-white';
	/** The profile's own run stands out among the ghosts. */
	const tone = (mine: boolean, other: string) => (mine ? COUNT_ACCENT : other);
	let rankingOpen = $state(false);
	const ranking = $derived(
		round?.best[0] ? mlaGhostRanking(season, match, { team: subjectName, play: round.best[0] }) : []
	);

	const dates = profileDates();
	const league = $derived(mlaLeagueBest(season, match));
	const metrics = $derived(mlaMetrics(season, match));
	const metricRows = $derived(
		round ? metrics.filter((metric) => round.metricBest[metric.id] !== undefined) : []
	);

	const bestColumns = $derived<WidgetTableColumn[]>([
		{ label: '#' },
		{ label: m.standalones_mla_score(), align: 'right' },
		{ label: m.standalones_mla_player_1() },
		{ label: m.standalones_mla_player_2() },
		...(dates.shown ? [{ label: m.standalones_mla_date(), align: 'right' as const }] : [])
	]);
	const rankingColumns: WidgetTableColumn[] = [
		{ label: '#' },
		{ label: m.standalones_mla_team() },
		{ label: m.standalones_mla_player_1() },
		{ label: m.standalones_mla_player_2() },
		{ label: m.standalones_mla_score(), align: 'right' }
	];
	const metricColumns = $derived<WidgetTableColumn[]>([
		{ label: m.standalones_mla_metric() },
		{ label: m.standalones_mla_metric_best(), align: 'right' },
		...(teams ? [{ label: m.standalones_mla_ghost_metric_best(), align: 'right' as const }] : [])
	]);
</script>

{#if !round || round.plays === 0}
	<WidgetEmpty>{m.standalones_mla_no_runs()}</WidgetEmpty>
{:else}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ label: m.standalones_mla_runs(), value: round.plays },
					{ label: m.standalones_mla_best_score(), value: round.best[0]?.score ?? null },
					...(teams
						? [
								{ label: m.standalones_mla_ghost_best(), value: league.total },
								{
									label: m.standalones_mla_ghost_place(),
									value: round.leagueRank,
									of: round.leaguePlaces,
									open: ranking.length ? () => (rankingOpen = true) : undefined
								}
							]
						: [])
				]
			]}
		/>

		<div>
			<SectionLabel>{m.standalones_mla_best_scores()}</SectionLabel>
			{#if round.best.length}
				<WidgetTable columns={bestColumns} rows={round.best}>
					{#snippet row(play, i)}
						<!-- On a phone the score and the date join the place's line. -->
						<td class="{widgetTableCell} text-primary-500 align-middle tabular-nums">
							<span class="flex items-baseline gap-2">
								{m.standalones_mla_place({ n: i + 1 })}
								<span class="{STACKED_ONLY} items-baseline gap-1.5">
									<span class="font-semibold {STRONG}">{play.score}</span>
									<span class="text-xs">{m.standalones_mla_score()}</span>
									{#if dates.shown}<span class="ml-2 text-xs"><FinishDate ms={play.date} /></span
										>{/if}
								</span>
							</span>
						</td>
						<td
							class="{widgetTableCell} {WIDE_ONLY} text-right align-middle font-semibold tabular-nums {STRONG}"
						>
							{play.score}
						</td>
						<td class="{widgetTableCell} {EVEN_SHARE} align-middle"
							><MlaSeat player={play.players[0]} {tip} onOpen={opener(play.players[0])} /></td
						>
						<td class="{widgetTableCell} {EVEN_SHARE} align-middle"
							><MlaSeat player={play.players[1]} {tip} onOpen={opener(play.players[1])} /></td
						>
						{#if dates.shown}
							<td class="{widgetTableCell} {WIDE_ONLY} text-right align-middle"
								><FinishDate ms={play.date} /></td
							>
						{/if}
					{/snippet}
				</WidgetTable>
			{:else}
				<WidgetEmpty>{m.standalones_mla_no_score()}</WidgetEmpty>
			{/if}
		</div>

		{#if metricRows.length}
			<div>
				<SectionLabel>{m.standalones_mla_by_metric()}</SectionLabel>
				<WidgetTable columns={metricColumns} rows={metricRows} key={(metric) => metric.id}>
					{#snippet row(metric)}
						<td class="{widgetTableCell} text-black dark:text-white">{metric.name}</td>
						<td
							class="{widgetTableCell} text-right font-semibold text-black tabular-nums dark:text-white"
							>{round.metricBest[metric.id]}</td
						>
						{#if teams}
							<td class="{widgetTableCell} text-primary-500 text-right tabular-nums"
								>{league.metrics[metric.id] ?? '-'}</td
							>
						{/if}
					{/snippet}
				</WidgetTable>
			</div>
		{/if}
	</div>
	<Modal
		isOpen={rankingOpen}
		onClose={() => (rankingOpen = false)}
		maxWidth="lg"
		title={m.standalones_mla_ghost_place()}
	>
		<WidgetTable columns={rankingColumns} rows={ranking} key={(line) => line.key}>
			{#snippet row(line)}
				<!-- On a phone the team and its score, labelled, join the place's line. -->
				<td
					class="{widgetTableCell} align-middle tabular-nums {tone(line.mine, 'text-primary-500')}"
				>
					<span class="flex items-baseline gap-2">
						{m.standalones_mla_place({ n: line.place })}
						<span class="{STACKED_ONLY} items-baseline gap-2 {line.mine ? 'font-semibold' : ''}">
							<span class={tone(line.mine, STRONG)}>{line.team}</span>
							<span class="ml-1 font-semibold {tone(line.mine, STRONG)}">{line.score}</span>
							<span class="text-primary-500 text-xs font-normal">{m.standalones_mla_score()}</span>
						</span>
					</span>
				</td>
				<td
					class="{widgetTableCell} {WIDE_ONLY} align-middle {line.mine
						? 'font-semibold'
						: ''} {tone(line.mine, STRONG)}"
				>
					{line.team}
				</td>
				<td class="{widgetTableCell} {EVEN_SHARE} align-middle"
					><MlaSeat player={line.players[0]} {tip} onOpen={opener(line.players[0])} /></td
				>
				<td class="{widgetTableCell} {EVEN_SHARE} align-middle"
					><MlaSeat player={line.players[1]} {tip} onOpen={opener(line.players[1])} /></td
				>
				<td
					class="{widgetTableCell} {WIDE_ONLY} text-right align-middle font-semibold tabular-nums {tone(
						line.mine,
						STRONG
					)}"
				>
					{line.score}
				</td>
			{/snippet}
		</WidgetTable>
	</Modal>
	<Modal
		isOpen={viewingDeck !== null}
		onClose={() => (viewingDeck = null)}
		title={viewingDeck?.title ?? ''}
		maxWidth="full"
	>
		{#if viewingDeck}
			<DeckDisplay deck={viewingDeck.deck} {cardResolver} />
		{/if}
	</Modal>
	<HoverTip {tip} />
{/if}
