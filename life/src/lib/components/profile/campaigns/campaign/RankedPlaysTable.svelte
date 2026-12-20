<!-- @component A scoreboard: the 3 best plays at each tracked difficulty in one table, each with its score (opening the play's log), the cards that make it up when given, where it was played and its investigators; a rank not reached yet is an empty row. On a phone the score joins the rank's line and the campaign is left out. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import type { RankedPlay, RankedPlays } from '$lib/campaign/records/play-ref';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		PlayedIn,
		Highscore,
		SectionLabel,
		STACKED_ONLY,
		TipCardSquare,
		WIDE_ONLY,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		top,
		heading,
		scoreLabel,
		cardsLabel = null,
		extraLabel = null,
		extra,
		ranks = 3
	}: {
		top: RankedPlays;
		heading: string;
		scoreLabel: string;
		/** The column of each play's cards; none without a label. */
		cardsLabel?: string | null;
		/** A column of something each play's score tells, after the score; none without a label. */
		extraLabel?: string | null;
		extra?: Snippet<[RankedPlay]>;
		ranks?: number;
	} = $props();

	const profile = getProfileContext();
	const campaigns = $derived(new Map((profile.payload?.campaigns ?? []).map((c) => [c.id, c])));
	/** Each tracked difficulty's ranks in one table, so the columns line up; empty ranks null. */
	const rows = $derived(
		trackedTierList(profile.payload?.settings.trackedDifficulties ?? []).flatMap((difficulty) => {
			const plays = top.find((t) => t.difficulty === difficulty)?.plays ?? [];
			return Array.from({ length: ranks }, (_, i) => ({
				difficulty,
				rank: i + 1,
				play: plays[i] ?? null
			}));
		})
	);
	const columns = $derived([
		{ label: m.campaign_ranked_col_rank() },
		{ label: scoreLabel, align: 'right' as const },
		...(extraLabel ? [{ label: extraLabel }] : []),
		...(cardsLabel ? [{ label: cardsLabel }] : []),
		{ label: m.campaign_ranked_col_campaign() },
		{ label: m.campaign_ranked_col_investigators() }
	]);
	const tip = new HoverTipState();
	const TEXT = 'text-black dark:text-white';
	/** Its campaign as the profile lists it, so a stripped name stays stripped. */
	const campaignOf = (p: RankedPlay) => {
		const c = p.campaignId ? campaigns.get(p.campaignId) : undefined;
		return c
			? { id: c.id, campaignCode: c.campaignCode, title: c.title, difficulty: p.difficulty }
			: null;
	};
</script>

{#snippet score(p: RankedPlay)}
	<Highscore campaignId={p.campaignId} label={scoreLabel} class="{TEXT} font-semibold tabular-nums"
		>{p.score}</Highscore
	>
{/snippet}

{#snippet squares(codes: readonly string[])}
	<span class="flex flex-wrap gap-1">
		{#each codes as code (code)}
			{@const card = cardByCode(code)}
			{#if card}<TipCardSquare {card} {tip} small />{/if}
		{/each}
	</span>
{/snippet}

<div class="space-y-4">
	<SectionLabel variant="heading" align="center">{heading}</SectionLabel>
	<WidgetTable {columns} {rows} key={(r) => `${r.difficulty}-${r.rank}`}>
		{#snippet row(r)}
			<td class="{widgetTableCell} {TEXT} tabular-nums">
				<span class="flex items-center gap-1.5 whitespace-nowrap">
					<DifficultyCoin
						difficulty={r.difficulty as Difficulty}
						size="size-5"
						{tip}
					/>{m.campaign_ranked_rank({ n: r.rank })}
					<!-- On a phone the score joins this line, and opens the log in place of the campaign. -->
					<span class="{STACKED_ONLY} ml-2 items-baseline gap-1.5">
						{#if r.play}{@render score(r.play)}<span class="text-primary-500 text-xs"
								>{scoreLabel}</span
							>{:else}<span class="text-primary-400 dark:text-primary-500">—</span>{/if}
					</span>
				</span>
			</td>
			{#if r.play}
				<td class="{widgetTableCell} {WIDE_ONLY} text-right tabular-nums"
					>{@render score(r.play)}</td
				>
				{#if extraLabel}
					<td class={widgetTableCell}>{@render extra?.(r.play)}</td>
				{/if}
				{#if cardsLabel}
					<td class={widgetTableCell}>{@render squares(r.play.cards ?? [])}</td>
				{/if}
				<td class="{widgetTableCell} {WIDE_ONLY}">
					<PlayedIn
						campaign={campaignOf(r.play)}
						date={r.play.date}
						named
						showDifficulty={false}
						{tip}
					/>
				</td>
				<td class={widgetTableCell}>{@render squares(r.play.investigators)}</td>
			{:else}
				<!-- Wide only: on a phone the rank's line already says "—". -->
				<td
					colspan={3 + (cardsLabel ? 1 : 0) + (extraLabel ? 1 : 0)}
					class="{widgetTableCell} {WIDE_ONLY} text-primary-400 dark:text-primary-500">—</td
				>
			{/if}
		{/snippet}
	</WidgetTable>
</div>
<HoverTip {tip} />
