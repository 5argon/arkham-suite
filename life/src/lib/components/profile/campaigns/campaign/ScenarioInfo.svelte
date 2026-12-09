<!--
@component
A scenario passport: plays and Succeed/Failed in the corner, resolutions reached and the reward
highscore, the caller's `stats`, the scenario's achievements, then `children`. The scenario's name
and icon are on the widget frame. Under log-only the plays, results and resolutions are what the
campaign log alone tells, and the highscore hides. When the profile hides scenario outcomes, the
corner shows plays in place of Succeed and Failed.
-->
<script lang="ts" module>
	export interface HeaderCard {
		code?: string;
		src?: string;
		/** Defaults to the card's name. */
		label?: string;
		tone?: 'primary' | 'danger';
		objectTop?: boolean;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import { difficultyLabel, nTimes, orderedDifficulties } from '$lib/campaign/utils/difficulty';
	import { resolutionShort } from '$lib/campaign/utils/resolutions';
	import { scenarioMeta } from '$lib/campaign/utils/scenario-meta';
	import {
		isVictoryDisplay,
		rewardBreakdownEntry,
		rewardHighscoreLabel,
		rewardUnit
	} from '$lib/campaign/utils/scenario-reward';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import {
		AchievementMark,
		CardThumb,
		COUNT_ACCENT,
		COUNT_MUTED,
		Highscore,
		HoverTip,
		HoverTipState,
		SectionLabel,
		UNREACHED,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import CornerStat from './CornerStat.svelte';
	import ResolutionChips from './ResolutionChips.svelte';

	let {
		ctx,
		location = null,
		plays = null,
		showPlays = false,
		hideResolutions = false,
		hideVp = false,
		empty = null,
		headerCards = [],
		headerMeta,
		cornerExtra,
		stats,
		children
	}: {
		ctx: WidgetContext;
		/** A line under the header art. */
		location?: string | null;
		/** The corner's play count; otherwise `showPlays` adds the scenario record's. Succeed and Failed
		 *  always come from the scenario record. */
		plays?: Tally | null;
		showPlays?: boolean;
		hideResolutions?: boolean;
		hideVp?: boolean;
		/** Shown instead of `stats` when set. */
		empty?: string | null;
		headerCards?: HeaderCard[];
		headerMeta?: Snippet;
		cornerExtra?: Snippet;
		stats?: Snippet;
		children?: Snippet;
	} = $props();

	const scenarioId = $derived(ctx.scenario ?? '');
	const family = $derived(ctx.family);
	const logOnly = $derived(ctx.logOnly);

	const stat = $derived(ctx.scenarios?.scenarios.find((s) => s.scenario === scenarioId) ?? null);

	const scenarioAch = $derived.by(() => {
		if (ctx.config.hideAchievements === true) return [];
		const log = family ? getCampaignLog(family) : undefined;
		const tagged = new Set(
			(log?.db.achievements ?? []).filter((a) => a.scenario === scenarioId).map((a) => a.id)
		);
		return ctx.achievements.filter((a) => tagged.has(a.id));
	});

	const resolutionIds = $derived(stat?.resolutions ?? []);
	const verdicts = $derived(stat?.verdicts ?? {});
	// Under log-only, `ctx.scenarios` holds what the campaign log alone tells.
	const showResolutions = $derived(!hideResolutions && resolutionIds.length > 0);
	const resolutionsWith = (verdict: string) =>
		Object.keys(verdicts)
			.filter((r) => verdicts[r] === verdict)
			.map(resolutionShort)
			.join(' · ');

	const vd = $derived(isVictoryDisplay(family, scenarioId));
	/** A curated 0 means the scenario keeps no highscore. */
	const scenarioMax = $derived(scenarioMeta(family, scenarioId)?.maxXp);
	const vpBest = $derived(stat?.best ?? 0);
	const showVp = $derived(!logOnly && !hideVp && vpBest > 0 && scenarioMax !== 0);
	const vpBreakdown = $derived.by(() => {
		const b = stat?.bestByDifficulty ?? {};
		return orderedDifficulties(b)
			.filter((t) => b[t] != null)
			.map((t) => rewardBreakdownEntry(vd, difficultyLabel(t), b[t]))
			.join(' · ');
	});

	/** Off, Succeed and Failed are left out and the plays count stands in for them. */
	const outcomes = profileOutcomes();
	const playsStat = $derived<Tally | null>(
		plays ??
			(showPlays || !outcomes.scenario ? (stat?.plays ?? { total: 0, byDifficulty: {} }) : null)
	);
	const succeed = $derived(outcomes.scenario ? (stat?.succeed ?? null) : null);
	const failed = $derived(outcomes.scenario ? (stat?.failed ?? null) : null);
	const neverPlayed = $derived(
		!!playsStat && !playsStat.total && !succeed?.total && !failed?.total
	);
	const showCorner = $derived(
		!!playsStat?.total || !!succeed?.total || !!failed?.total || neverPlayed || !!cornerExtra
	);
	const hasHeaderLead = $derived(!!headerMeta || !!location || headerCards.length > 0);

	const tip = new HoverTipState();
</script>

{#snippet cornerStats()}
	<div class="ml-auto flex shrink-0 flex-wrap items-start justify-end gap-x-4 gap-y-1 text-right">
		{#if playsStat?.total}
			<CornerStat
				tally={playsStat}
				label={m.campaign_scenario_played()}
				tip={m.campaign_scenario_played_tip({ count: nTimes(playsStat.total) })}
			/>
		{/if}
		{#if succeed?.total}
			<CornerStat
				tally={succeed}
				label={m.campaign_scenario_succeed()}
				tip={m.campaign_scenario_succeed_tip({ count: nTimes(succeed.total) })}
				details={[resolutionsWith('win')]}
			/>
		{/if}
		{#if failed?.total}
			<CornerStat
				tally={failed}
				label={m.campaign_scenario_failed()}
				tip={m.campaign_scenario_failed_tip({ count: nTimes(failed.total) })}
				details={[resolutionsWith('loss')]}
				class={COUNT_MUTED}
			/>
		{/if}
		{@render cornerExtra?.()}
		{#if neverPlayed}
			<p class="text-primary-400 text-xs italic">{m.campaign_scenario_never_played()}</p>
		{/if}
	</div>
{/snippet}

{#snippet coverageBlock()}
	<div class="flex flex-wrap items-start gap-x-6 gap-y-2">
		{#if showResolutions}
			<div>
				<SectionLabel>{m.campaign_scenario_resolutions()}</SectionLabel>
				<ResolutionChips
					ids={resolutionIds}
					visited={new Set(stat?.visited ?? [])}
					tallies={stat?.tallies ?? null}
					{verdicts}
				/>
			</div>
		{/if}
		{#if showVp}
			{@const label = `${rewardHighscoreLabel(vd)} ${rewardUnit(vd, vpBest)}`}
			<div
				role="img"
				aria-label="{label}{vpBreakdown ? ` — ${vpBreakdown}` : ''}"
				class="cursor-default"
				onmouseenter={(e) => tip.show(label, vpBreakdown, e)}
				onmouseleave={tip.hide}
			>
				<SectionLabel>{rewardHighscoreLabel(vd)}</SectionLabel>
				<span class="{COUNT_ACCENT} text-lg leading-none font-bold tabular-nums"
					><Highscore campaignId={stat?.bestCampaignId} {label}>{rewardUnit(vd, vpBest)}</Highscore
					>{#if scenarioMax}<span class="text-primary-400 ml-0.5 text-xs font-normal"
							>/ {rewardUnit(vd, scenarioMax)}</span
						>{/if}</span
				>
			</div>
		{/if}
	</div>
{/snippet}

<div class="flex flex-col gap-4">
	{#if hasHeaderLead}
		<!-- Wraps when narrow: the notes keep at least 10rem, else they and the counts take lines of their own. -->
		<div class="flex flex-wrap items-start gap-3">
			{#each headerCards as card, i (i)}
				<CardThumb
					code={card.code}
					src={card.src}
					alt={card.label}
					tone={card.tone}
					objectTop={card.objectTop}
				/>
			{/each}
			{#if location || headerMeta}
				<div class="min-w-0 flex-1 basis-40">
					{#if location}
						<div class="text-primary-500 text-xs">{location}</div>
					{/if}
					{@render headerMeta?.()}
				</div>
			{/if}
			{#if showCorner}{@render cornerStats()}{/if}
		</div>
		{#if showResolutions || showVp}{@render coverageBlock()}{/if}
	{:else if showResolutions || showVp}
		<div class="flex flex-wrap items-start justify-between gap-3">
			<div class="min-w-0">{@render coverageBlock()}</div>
			{#if showCorner}{@render cornerStats()}{/if}
		</div>
	{:else if showCorner}
		<div class="flex justify-end">{@render cornerStats()}</div>
	{/if}

	{#if empty}
		<WidgetEmpty>{empty}</WidgetEmpty>
	{:else}
		{@render stats?.()}
	{/if}

	{#if scenarioAch.length}
		<div>
			<SectionLabel>{m.campaign_scenario_achievements()}</SectionLabel>
			<ul class="flex flex-wrap gap-x-4 gap-y-1">
				{#each scenarioAch as a (a.id)}
					<li
						role="note"
						aria-label="{a.title}{a.text ? ` — ${a.text}` : ''}"
						class="flex cursor-default items-center gap-1.5 text-xs {a.earned ? '' : UNREACHED}"
						onmouseenter={(e) =>
							tip.show(
								a.text ?? '',
								a.earned
									? m.campaign_achievements_earned_on({
											tiers: a.earnedDifficulties.map(difficultyLabel).join(', ')
										})
									: '',
								e
							)}
						onmouseleave={tip.hide}
					>
						<AchievementMark earned={a.earned} count={a.earnCount}>
							<span class="font-medium text-black dark:text-white">{a.title}</span>
						</AchievementMark>
					</li>
				{/each}
			</ul>
		</div>
	{/if}

	{@render children?.()}
</div>

<HoverTip {tip} markup />
