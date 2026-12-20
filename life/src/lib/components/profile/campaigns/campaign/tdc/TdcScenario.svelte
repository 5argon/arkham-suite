<!-- @component A TDC dive site: its logged forks under short labels, the artifact recovered there, its glyphs lit once translated, and the task stories it reads with the latest plays that read them. -->
<script lang="ts">
	import { CardLine } from '@5argon/arkham-life-ui';
	import { cardByCode } from '$lib/card-data';
	import { TDC_GLYPHS_BY_SCENARIO, type CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		CappedList,
		HoverTip,
		HoverTipState,
		PlayedIn,
		SectionLabel,
		StatNumbers,
		TimesCount
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';
	import TdcGlyphRow from './TdcGlyphRow.svelte';
	import { TDC_SCENARIO_VIEWS, type TdcStat } from './tdc-views';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();

	const tip = new HoverTipState();
	const profile = getProfileContext();
	const campaigns = $derived(new Map((profile.payload?.campaigns ?? []).map((c) => [c.id, c])));

	const scenario = $derived(ctx.scenario ?? '');
	const view = $derived(TDC_SCENARIO_VIEWS[scenario]);
	/** Succeeded and Failed only where the scenario's resolutions are a win or a loss. */
	const hasOutcome = $derived.by(() => {
		const stat = ctx.scenarios?.scenarios.find((s) => s.scenario === scenario);
		return !!(stat?.succeed || stat?.failed);
	});
	const glyphIds = $derived(TDC_GLYPHS_BY_SCENARIO.find((g) => g.scenario === scenario)?.ids ?? []);

	const stat = (s: TdcStat) => ({ tally: tdc?.scenarios[scenario]?.[s.key], label: s.label() });
	const rows = $derived(
		(view?.groups ?? []).map((g) => ({ heading: g.heading?.(), stats: g.stats.map(stat) }))
	);
	const stories = $derived(
		ctx.logOnly
			? []
			: (tdc?.taskStories[scenario] ?? []).map((s) => ({
					...s,
					card: cardByCode(s.code),
					plays: s.plays.map((p, i) => {
						const c = p.campaignId ? campaigns.get(p.campaignId) : undefined;
						return {
							key: `${p.campaignId ?? 'play'}-${i}`,
							play: p,
							campaign: c
								? {
										id: c.id,
										campaignCode: c.campaignCode,
										title: c.title,
										difficulty: p.difficulty
									}
								: null
						};
					})
				}))
	);
</script>

<ScenarioInfo
	{ctx}
	showPlays
	headerCards={view?.header ? [{ ...view.header, objectTop: true }] : []}
>
	{#snippet stats()}
		<StatNumbers empty={m.campaign_tdc_scenario_empty()} {rows} />
		{#if hasVersionTable(ctx)}
			<ScenarioVersionTable
				{ctx}
				versionLabel={m.campaign_tdc_direction_col()}
				label={(v) =>
					v === 'west' ? m.campaign_tdc_direction_west() : m.campaign_tdc_direction_east()}
				showSucceedFailed={hasOutcome}
				showPlays={!hasOutcome}
				showXp
			/>
		{/if}
	{/snippet}
	{#if glyphIds.length && tdc}
		<div>
			<SectionLabel
				sub={m.campaign_count_of({
					shown: tdc.glyphs.byScenario[scenario] ?? 0,
					total: glyphIds.length
				})}>{m.campaign_tdc_glyphs_col()}</SectionLabel
			>
			<TdcGlyphRow {tdc} ids={glyphIds} />
		</div>
	{/if}
	{#if stories.length}
		<SectionLabel variant="heading" align="center">{m.campaign_tdc_task_stories()}</SectionLabel>
	{/if}
	{#each stories as s (s.task)}
		<div>
			<div class="flex items-center justify-between gap-2">
				{#if s.card}<CardLine card={s.card} hideQuantity />{:else}{s.task}{/if}
				<TimesCount tally={s.count} label={s.card?.name ?? s.task} />
			</div>
			{#if s.plays.length}
				<CappedList items={s.plays} limit={3} modalTitle={s.card?.name ?? s.task}>
					{#snippet list(shown)}
						<!-- The play's name only where the line has room for it. -->
						<ul class="@container mt-1 space-y-1">
							{#each shown as r (r.key)}
								<li class="@md:hidden">
									<PlayedIn
										investigator={r.play.holder}
										campaign={r.campaign}
										date={r.play.date}
										{tip}
									/>
								</li>
								<li class="hidden @md:block">
									<PlayedIn
										investigator={r.play.holder}
										campaign={r.campaign}
										date={r.play.date}
										named
										{tip}
									/>
								</li>
							{/each}
						</ul>
					{/snippet}
				</CappedList>
			{/if}
		</div>
	{/each}
	<HoverTip {tip} />
</ScenarioInfo>
