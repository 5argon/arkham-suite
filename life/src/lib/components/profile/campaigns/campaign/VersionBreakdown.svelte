<!--
@component
A per-version table: Succeed / Failed / Plays / Resolutions / reward highscore columns plus an
optional `extra` column. In log-only mode its rows are the campaign log's copy of the scenario
records (`ctx.scenarios`), so only the reward column hides, and the whole table hides when the
version itself needs Extra data (`versionFromLog` false). When the profile hides scenario outcomes,
plays stand in for Succeed / Failed and the resolution chips say nothing of success. When it hides
the resolution coverage, the Resolutions column goes.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import { profileOutcomes } from '$lib/components/profile/_framework/profile-outcomes';
	import type { VersionRow } from '$lib/campaign/stats/version-stats';
	import { rewardUnit, rewardVersionColumn } from '$lib/campaign/utils/scenario-reward';
	import {
		COUNT_ACCENT,
		COUNT_MUTED,
		CountWithBreakdown,
		Highscore,
		SectionLabel,
		TimesCount,
		WidgetTable,
		widgetTableCell,
		type WidgetTableColumn
	} from '$lib/components/profile/_primitives';
	import ResolutionChips from './ResolutionChips.svelte';

	let {
		rows,
		title,
		showSucceedFailed = false,
		showPlays = false,
		showXp = false,
		victoryDisplay = true,
		extraLabel,
		extra,
		versionLabel,
		playsLabel,
		logOnly = false,
		versionFromLog = false
	}: {
		rows: VersionRow[];
		title?: string;
		showSucceedFailed?: boolean;
		showPlays?: boolean;
		showXp?: boolean;
		/** VP (victory display) or XP wording. */
		victoryDisplay?: boolean;
		extraLabel?: string;
		extra?: Snippet<[VersionRow]>;
		versionLabel?: string;
		playsLabel?: string;
		logOnly?: boolean;
		versionFromLog?: boolean;
	} = $props();

	const outcomes = profileOutcomes();
	/** Off, the Succeed / Failed columns give way to plays. */
	const sf = $derived(showSucceedFailed && outcomes.scenario);
	const xp = $derived(showXp && !logOnly);
	const plays = $derived(showPlays || (showSucceedFailed && !outcomes.scenario));

	const columns = $derived.by((): WidgetTableColumn[] => {
		const cols: WidgetTableColumn[] = [{ label: versionLabel ?? m.campaign_version_version() }];
		if (sf)
			cols.push({ label: m.campaign_scenario_succeed() }, { label: m.campaign_scenario_failed() });
		if (plays) cols.push({ label: playsLabel ?? m.campaign_version_plays() });
		if (extra) cols.push({ label: extraLabel ?? '' });
		if (outcomes.resolutions) cols.push({ label: m.campaign_scenario_resolutions() });
		if (xp) cols.push({ label: rewardVersionColumn(victoryDisplay) });
		return cols;
	});
</script>

{#if !(logOnly && !versionFromLog)}
	<div>
		{#if title}
			<SectionLabel>{title}</SectionLabel>
		{/if}
		<WidgetTable {columns} {rows} key={(r) => r.id}>
			{#snippet row(r)}
				<td class="{widgetTableCell} font-semibold {r.accent ?? 'text-black dark:text-white'}">
					{#if r.badge}<span class="text-primary-400 mr-1 text-[0.65rem] tracking-wide uppercase"
							>{r.badge}</span
						>{/if}
					{r.label}
				</td>
				{#if sf}
					<td class="{widgetTableCell} tabular-nums">
						{#if !r.noOutcome}<TimesCount
								tally={r.succeed}
								label="{r.label}: {m.campaign_scenario_succeed()}"
							/>{/if}
					</td>
					<td class="{widgetTableCell} tabular-nums">
						{#if !r.noOutcome}<TimesCount
								tally={r.failed}
								class={COUNT_MUTED}
								label="{r.label}: {m.campaign_scenario_failed()}"
							/>{/if}
					</td>
				{/if}
				{#if plays}
					<td class="{widgetTableCell} tabular-nums">
						<TimesCount tally={r.plays} label={r.label} />
					</td>
				{/if}
				{#if extra}
					<td class={widgetTableCell}>{@render extra(r)}</td>
				{/if}
				{#if outcomes.resolutions}
					<td class={widgetTableCell}>
						{#if r.resolutionIds?.length}
							<ResolutionChips
								ids={r.resolutionIds}
								visited={r.reached ?? new Set()}
								tallies={r.tallies ?? null}
								verdicts={r.verdicts ?? null}
								nowrap
							/>
						{:else}<span class="text-primary-400">—</span>{/if}
					</td>
				{/if}
				{#if xp}
					<td class="{widgetTableCell} tabular-nums">
						{#if r.vpBest != null}
							<Highscore
								campaignId={r.vpCampaignId}
								class={COUNT_ACCENT}
								label="{r.label}: {rewardUnit(victoryDisplay, r.vpBest)}"
							>
								<CountWithBreakdown
									value={rewardUnit(victoryDisplay, r.vpBest)}
									byDifficulty={r.vpByDifficulty ?? null}
									format={(n) => rewardUnit(victoryDisplay, n)}
									class="{COUNT_ACCENT} font-semibold"
								/>
							</Highscore>
						{:else}<span class="text-primary-400">—</span>{/if}
					</td>
				{/if}
			{/snippet}
		</WidgetTable>
	</div>
{/if}
