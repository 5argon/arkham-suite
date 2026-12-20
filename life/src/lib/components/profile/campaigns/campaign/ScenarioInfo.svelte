<!--
@component
A scenario passport: plays and Succeed/Failed in the corner, resolutions reached and the reward
highscore, the Refractions made for the scenario (lit once used, with the resolutions reached under
each when the profile tracks them), the caller's `stats`, the scenario's achievements (and
`achievements`), then `children`. The scenario's name
and icon are on the widget frame. Under log-only the plays, results and resolutions are what the
campaign log alone tells, and the highscore hides. When the profile hides scenario outcomes, the
corner shows plays in place of Succeed and Failed. When it hides the resolution coverage, the
resolutions reached go, and a Refraction keeps its own.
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
		highscoreOf,
		isVictoryDisplay,
		rewardBreakdownEntry,
		rewardHighscoreLabel,
		rewardUnit
	} from '$lib/campaign/utils/scenario-reward';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import {
		CardThumb,
		COUNT_ACCENT,
		COUNT_MUTED,
		Highscore,
		HoverTip,
		HoverTipState,
		SectionLabel,
		TimesCount,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import CornerStat from './CornerStat.svelte';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import { ultimatumBoonLabel } from '$lib/campaign/records/ultimatums-boons';
	import WidgetAchievements, { achievementsOf } from './WidgetAchievements.svelte';
	import ResolutionChips from './ResolutionChips.svelte';

	let {
		ctx,
		location = null,
		plays = null,
		showPlays = false,
		hideResolutions = false,
		hideVp = false,
		empty = null,
		achievements = [],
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
		/** More achievement ids listed after the scenario's own, such as an ending's. */
		achievements?: readonly string[];
		headerCards?: HeaderCard[];
		headerMeta?: Snippet;
		cornerExtra?: Snippet;
		stats?: Snippet;
		children?: Snippet;
	} = $props();

	const scenarioId = $derived(ctx.scenario ?? '');
	const family = $derived(ctx.family);
	const logOnly = $derived(ctx.logOnly);

	/** With scenario outcomes off, Succeed and Failed are left out and the plays count stands in. */
	const outcomes = profileOutcomes();

	const stat = $derived(ctx.scenarios?.scenarios.find((s) => s.scenario === scenarioId) ?? null);
	/** The Refractions made for this scenario; a Return To scenario has its original's. */
	const refractions = $derived(
		ctx.refractions.filter(
			(r) => r.scenario && (r.scenario === scenarioId || `return_to_${r.scenario}` === scenarioId)
		)
	);

	const scenarioAch = $derived.by(() => {
		if (ctx.config.hideAchievements === true) return [];
		const log = family ? getCampaignLog(family) : undefined;
		const tagged = new Set(
			(log?.db.achievements ?? []).filter((a) => a.scenario === scenarioId).map((a) => a.id)
		);
		const own = ctx.achievements.filter((a) => tagged.has(a.id));
		const more = achievementsOf(ctx, achievements).filter((a) => !tagged.has(a.id));
		return [...own, ...more];
	});

	const resolutionIds = $derived(stat?.resolutions ?? []);
	const verdicts = $derived(stat?.verdicts ?? {});
	// Under log-only, `ctx.scenarios` holds what the campaign log alone tells.
	const showResolutions = $derived(
		outcomes.resolutions && !hideResolutions && resolutionIds.length > 0
	);
	const resolutionsWith = (verdict: string) =>
		Object.keys(verdicts)
			.filter((r) => verdicts[r] === verdict)
			.map(resolutionShort)
			.join(' · ');

	const vd = $derived(isVictoryDisplay(family, scenarioId));
	/** A curated 0 means the scenario keeps no highscore. */
	const scenarioMax = $derived(scenarioMeta(family, scenarioId)?.maxXp);
	const vpBest = $derived(highscoreOf(stat));
	const showVp = $derived(!logOnly && !hideVp && vpBest !== null && scenarioMax !== 0);
	const vpBreakdown = $derived.by(() => {
		const b = stat?.bestByDifficulty ?? {};
		return orderedDifficulties(b)
			.filter((t) => b[t] != null)
			.map((t) => rewardBreakdownEntry(vd, difficultyLabel(t), b[t]))
			.join(' · ');
	});

	const playsStat = $derived<Tally | null>(
		plays ??
			(showPlays || !outcomes.scenario ? (stat?.plays ?? { total: 0, byDifficulty: {} }) : null)
	);
	const succeed = $derived(outcomes.scenario ? (stat?.succeed ?? null) : null);
	const failed = $derived(outcomes.scenario ? (stat?.failed ?? null) : null);
	const showCorner = $derived(
		!!playsStat?.total || !!succeed?.total || !!failed?.total || !!cornerExtra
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
		{#if showVp && vpBest !== null}
			{@const label = `${rewardHighscoreLabel(vd)} ${rewardUnit(vd, vpBest)}`}
			<div
				role="img"
				aria-label="{label}{vpBreakdown ? `: ${vpBreakdown}` : ''}"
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

{#snippet refractionBlock()}
	<div>
		<SectionLabel>{m.campaign_scenario_refractions()}</SectionLabel>
		<ul class="space-y-1.5 text-sm">
			{#each refractions as r (r.id)}
				{@const { name, text } = ultimatumBoonLabel(r.id)}
				{@const used = r.tally.total > 0}
				<li class="flex flex-wrap items-center gap-x-3 gap-y-1">
					<span
						class={[
							'inline-flex cursor-default items-center gap-2',
							used ? 'text-black dark:text-white' : 'opacity-40 grayscale'
						]}
						role="img"
						aria-label={name}
						onmouseenter={(e) => tip.showSections([text], e, true)}
						onmouseleave={tip.hide}
					>
						<FaIcon icon={r.kind === 'boon' ? FaIconType.Boon : FaIconType.Ultimatum} duotone />
						{name}
					</span>
					{#if used}
						<TimesCount tally={r.tally} label={name} />
						<!-- What was reached with it in use; the Extra tab's, so not under log-only. -->
						{#if r.resolutions && !logOnly && resolutionIds.length}
							<ResolutionChips
								ids={resolutionIds}
								visited={new Set(Object.keys(r.resolutions))}
								{verdicts}
							/>
						{/if}
					{/if}
				</li>
			{/each}
		</ul>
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

	{#if refractions.length}{@render refractionBlock()}{/if}

	{#if empty}
		<WidgetEmpty>{empty}</WidgetEmpty>
	{:else}
		{@render stats?.()}
	{/if}

	<WidgetAchievements achievements={scenarioAch} />

	{@render children?.()}
</div>

<HoverTip {tip} markup />
