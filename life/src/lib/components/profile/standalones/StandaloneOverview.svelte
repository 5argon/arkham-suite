<!-- @component A standalone scenario's plays and best score, then per tracked difficulty it can be played at, as a campaign's overview has them: won or not, its win / loss tally, and every resolution lit when reached there, named by what it wrote in the Campaign Log. When the profile hides campaign outcomes, each difficulty shows its plays and the resolutions their chips. -->
<script lang="ts">
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';
	import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import {
		COUNT_ACCENT,
		COUNT_MUTED,
		StatNumbers,
		WidgetEmpty,
		WidgetNote,
		type Stat
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import StandaloneResolutionMark from './StandaloneResolutionMark.svelte';
	import { resolutionFaces } from './standalone-faces';

	let {
		stat,
		trackedDifficulties,
		difficulties
	}: {
		stat: StandaloneArchiveStat | null;
		trackedDifficulties: Difficulty[];
		/** What it can be played at, in the plays `stat` counts (`standaloneDifficulties`). */
		difficulties: Difficulty[];
	} = $props();

	const outcomes = profileOutcomes();
	const tiers = $derived(
		trackedTierList(trackedDifficulties).filter((t) => difficulties.includes(t))
	);
	const faces = $derived(stat ? resolutionFaces(stat, outcomes.campaign) : []);

	const STATE = {
		won: {
			label: m.standalones_state_won,
			cls: 'bg-rogue-100 dark:bg-rogue-900 text-rogue-700 dark:text-rogue-300'
		},
		attempted: {
			label: m.campaign_summary_state_attempted,
			cls: 'bg-survivor-100 dark:bg-survivor-900 text-survivor-700 dark:text-survivor-300'
		},
		blank: {
			label: m.campaign_summary_state_blank,
			cls: 'bg-primary-100 dark:bg-primary-800 text-primary-500'
		}
	} as const;
	function stateAt(s: StandaloneArchiveStat, t: string): keyof typeof STATE {
		if (!(s.plays.byDifficulty[t] ?? 0)) return 'blank';
		return (s.wins.byDifficulty[t] ?? 0) > 0 ? 'won' : 'attempted';
	}

	/** Plays, and the best score: an Experience scenario records its reward in the victory-display
	 *  field too. */
	function stats(s: StandaloneArchiveStat): Stat[] {
		const out: Stat[] = [
			{ value: s.plays.total, label: m.campaign_summary_play({ count: s.plays.total }) }
		];
		if (s.victoryDisplay) {
			out.push({ value: s.bestVictoryDisplay ?? '—', label: m.standalones_stat_best_vp() });
			if (s.bestEarnedXp != null)
				out.push({ value: s.bestEarnedXp, label: m.standalones_stat_best_xp() });
		} else {
			out.push({
				value: s.bestEarnedXp ?? s.bestVictoryDisplay ?? '—',
				label: m.standalones_stat_best_xp()
			});
		}
		return out;
	}

	const reachDetail = (n: number): string =>
		n > 0 ? m.campaign_summary_reached_times({ count: n }) : m.campaign_summary_not_reached();
</script>

{#if stat}
	<div class="space-y-4">
		<StatNumbers rows={[{ stats: stats(stat), keepEmpty: true }]} />

		<div class="space-y-2">
			{#each tiers as t (t)}
				{@const st = stateAt(stat, t)}
				{@const played = stat.plays.byDifficulty[t] ?? 0}
				<div class="border-primary-200 dark:border-primary-700 rounded border p-2.5">
					<div class="flex items-center gap-2 text-sm">
						<span class="w-16 shrink-0 font-semibold text-black dark:text-white"
							>{difficultyLabel(t)}</span
						>
						{#if !outcomes.campaign || stat.unwinnable}
							<span class="{played ? COUNT_ACCENT : COUNT_MUTED} tabular-nums"
								>{m.campaign_summary_tier_plays({ count: played })}</span
							>
						{:else}
							<span
								class="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium {STATE[st]
									.cls}"
							>
								{#if st === 'won'}<FaIcon icon={FaIconType.EndingWin} />{/if}
								{STATE[st].label()}
							</span>
							{#if played}
								<span
									class="text-primary-600 dark:text-primary-300 flex items-center gap-2 tabular-nums"
								>
									<span class={stat.wins.byDifficulty[t] ? COUNT_ACCENT : COUNT_MUTED}
										>{m.campaigns_record_wins({ count: stat.wins.byDifficulty[t] ?? 0 })}</span
									>
									<span class={COUNT_MUTED}
										>{m.campaigns_record_losses({
											count: stat.losses.byDifficulty[t] ?? 0
										})}</span
									>
								</span>
							{/if}
						{/if}
					</div>
					{#if faces.length}
						<div class="mt-2 flex flex-wrap items-center gap-2.5">
							{#each faces as f (f.resolution)}
								{@const n = f.tally.byDifficulty[t] ?? 0}
								<StandaloneResolutionMark
									resolution={f.resolution}
									kind={f.kind}
									reached={n > 0}
									size="text-xl"
									label="{f.label}: {reachDetail(n)}"
								/>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>
		{#if stat.unwinnable}<WidgetNote>{m.standalones_unwinnable()}</WidgetNote>{/if}
	</div>
{:else}
	<WidgetEmpty>{m.campaign_summary_not_played_yet()}</WidgetEmpty>
{/if}
