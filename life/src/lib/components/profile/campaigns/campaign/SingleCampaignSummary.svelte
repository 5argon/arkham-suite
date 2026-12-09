<!-- @component A campaign's plays and, per tracked difficulty, its clear state, win / loss tally and every ending lit when reached; each count and lit ending lists the campaigns behind it when pressed. When the profile hides campaign outcomes, each difficulty shows its plays instead, and the endings go by number in book order. -->
<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
	import { endingNumber } from '$lib/campaign/outcomes/ending-numbers';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import { FaIcon, FaIconType } from '@5argon/arkham-life-ui';

	import {
		ENDING_KIND_ORDER,
		type WinLossRecord,
		type ClearGridRow,
		type CampaignEndings
	} from '$lib/campaign/outcomes/clear-status';
	import type { Difficulty } from '$lib/campaign/profile/profile-settings';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { trackedTierList } from '$lib/campaign/records/tracking';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		COUNT_ACCENT,
		COUNT_MUTED,
		DifficultyCoin,
		HoverTip,
		HoverTipState,
		OutcomeFace,
		PlaysButton,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';

	let {
		record,
		clear,
		endings,
		trackedDifficulties,
		logOnly = false
	}: {
		record: WinLossRecord | null;
		clear: ClearGridRow | null;
		endings: CampaignEndings | null;
		trackedDifficulties: Difficulty[];
		logOnly?: boolean;
	} = $props();

	const tiers = $derived(trackedTierList(trackedDifficulties));
	const stateMeta: Record<string, { label: string; cls: string }> = {
		cleared: {
			label: m.campaign_summary_state_cleared(),
			cls: 'bg-rogue-100 dark:bg-rogue-900 text-rogue-700 dark:text-rogue-300'
		},
		special: {
			label: m.campaign_summary_state_special(),
			cls: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
		},
		attempted: {
			label: m.campaign_summary_state_attempted(),
			cls: 'bg-survivor-100 dark:bg-survivor-900 text-survivor-700 dark:text-survivor-300'
		},
		blank: {
			label: m.campaign_summary_state_blank(),
			cls: 'bg-primary-100 dark:bg-primary-800 text-primary-500'
		}
	};

	const plays = $derived(record?.plays ?? clear?.plays ?? 0);
	const profile = getProfileContext();
	/** A count as a tally of the plays behind it, for PlaysButton. */
	const behind = (count: number, refs: number[] | undefined, tier?: string): Tally => ({
		total: count,
		byDifficulty: tier ? { [tier]: count } : {},
		plays: refs ?? []
	});
	/** Every play, with its per-difficulty hover and the plays behind it. */
	const allPlays = $derived.by((): Tally => {
		const byDifficulty: Record<string, number> = {};
		const refs: number[] = [];
		for (const [tier, r] of Object.entries(record?.byDifficulty ?? {})) {
			byDifficulty[tier] = r.plays;
			refs.push(...(r.playRefs?.plays ?? []));
		}
		return { total: plays, byDifficulty, plays: refs.sort((a, b) => a - b) };
	});
	const atTier = (label: string, t: string) => `${difficultyLabel(t)} — ${label}`;

	const outcomes = profileOutcomes();
	const numberOf = (key: string) =>
		(endings && endingNumber(endings.family, key)) ?? Number.MAX_SAFE_INTEGER;
	const sortedEndings = $derived(
		(endings?.endings ?? [])
			// An ending the log alone can't establish (DWL's Act-4 R2) would look unreachable.
			.filter((e) => !(logOnly && e.nonLog))
			.sort((a, b) =>
				outcomes.campaign
					? ENDING_KIND_ORDER.indexOf(a.kind) - ENDING_KIND_ORDER.indexOf(b.kind)
					: numberOf(a.key) - numberOf(b.key)
			)
	);
	const reachDetail = (n: number): string =>
		n > 0 ? m.campaign_summary_reached_times({ count: n }) : m.campaign_summary_not_reached();

	// The clear-state badge wears the best ending face reached at that tier.
	const reachedBestAtTier = (t: string): boolean =>
		sortedEndings.some((e) => e.kind === 'best' && (e.tally.byDifficulty[t] ?? 0) > 0);
	function clearIcon(st: string, t: string): FaIconType | null {
		if (st === 'cleared')
			return reachedBestAtTier(t) ? FaIconType.EndingBetterWin : FaIconType.EndingWin;
		if (st === 'special') return FaIconType.EndingSpecial;
		return null;
	}

	const tip = new HoverTipState();
</script>

<div class="space-y-4">
	{#if plays === 0}
		<WidgetEmpty>{m.campaign_summary_not_played_yet()}</WidgetEmpty>
	{:else}
		<StatNumbers
			rows={[
				[
					record
						? {
								tally: allPlays,
								label: m.campaign_summary_play({ count: plays }),
								playsTitle: record.name
							}
						: { value: plays, label: m.campaign_summary_play({ count: plays }) }
				]
			]}
		/>

		<div class="space-y-2">
			{#each tiers as t (t)}
				{@const tr = record?.byDifficulty?.[t]}
				{@const st = clear?.byDifficulty?.[t] ?? 'blank'}
				{@const icon = clearIcon(st, t)}
				<div class="border-primary-200 dark:border-primary-700 rounded border p-2.5">
					<div class="flex items-center gap-2 text-sm">
						<span
							class="flex w-24 shrink-0 items-center gap-1.5 font-semibold text-black dark:text-white"
							><DifficultyCoin difficulty={t as Difficulty} size="size-5" {tip} />{difficultyLabel(
								t
							)}</span
						>
						{#if !outcomes.campaign}
							<PlaysButton
								tally={behind(tr?.plays ?? 0, tr?.playRefs?.plays, t)}
								label={difficultyLabel(t)}
								class="{tr?.plays ? COUNT_ACCENT : COUNT_MUTED} tabular-nums"
								>{m.campaign_summary_tier_plays({ count: tr?.plays ?? 0 })}</PlaysButton
							>
						{:else}
							<span
								class="flex items-center gap-1 rounded px-2 py-0.5 text-xs font-medium {stateMeta[
									st
								].cls}"
							>
								{#if icon !== null}<FaIcon {icon} />{/if}
								{stateMeta[st].label}
							</span>
						{/if}
						{#if outcomes.campaign && tr && tr.plays > 0}
							<span
								class="text-primary-600 dark:text-primary-300 flex items-center gap-2 tabular-nums"
							>
								<PlaysButton
									tally={behind(tr.wins, tr.playRefs?.wins, t)}
									label={atTier(outcomeLabel('win'), t)}
									class={tr.wins ? COUNT_ACCENT : COUNT_MUTED}
									>{m.campaigns_record_wins({ count: tr.wins })}</PlaysButton
								>
								<PlaysButton
									tally={behind(tr.losses, tr.playRefs?.losses, t)}
									label={atTier(outcomeLabel('loss'), t)}
									class={COUNT_MUTED}>{m.campaigns_record_losses({ count: tr.losses })}</PlaysButton
								>
								{#if tr.special > 0}
									<span
										role="img"
										aria-label={outcomeLabel('special')}
										onmouseenter={(e) => tip.showText(outcomeLabel('special'), e)}
										onmouseleave={tip.hide}
										class="inline-flex items-center gap-0.5"
										>{tr.special}<FaIcon icon={FaIconType.EndingSpecial} /></span
									>
								{/if}
							</span>
						{/if}
					</div>
					{#if sortedEndings.length}
						<div class="mt-2 flex flex-wrap gap-2.5">
							{#each sortedEndings as e (e.key)}
								{@const n = e.tally.byDifficulty[t] ?? 0}
								{@const refs = n && profile ? profile.countedPlays.at(e.tally.plays ?? [], t) : []}
								{#if refs.length && profile?.countedPlays.available}
									<button
										type="button"
										aria-haspopup="dialog"
										class="cursor-pointer hover:opacity-70"
										onclick={() =>
											profile.countedPlays.open(atTier(capitalizeFirst(e.text), t), refs)}
									>
										<OutcomeFace
											kind={e.kind}
											reached
											size="text-xl"
											label="{capitalizeFirst(e.text)} — {reachDetail(n)}"
											ending={endings ? { campaignCode: endings.family, key: e.key } : null}
										/>
									</button>
								{:else}
									<OutcomeFace
										kind={e.kind}
										reached={n > 0}
										size="text-xl"
										label="{capitalizeFirst(e.text)} — {reachDetail(n)}"
										ending={endings ? { campaignCode: endings.family, key: e.key } : null}
									/>
								{/if}
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
</div>

<HoverTip {tip} />
