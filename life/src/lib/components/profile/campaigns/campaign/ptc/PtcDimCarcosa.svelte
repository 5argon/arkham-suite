<!-- @component Dim Carcosa: the endings, the Hastur faced, the doom the Stranger's marks set, and who ended possessed. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import { versionFromLog } from '$lib/campaign/stats/version-stats';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import VersionBreakdown from '../VersionBreakdown.svelte';
	import { hasVersionTable, versionRows } from '../version-table';
	import PtcCardDateList from './PtcCardDateList.svelte';
	import { versionResolutions } from './ptc-spine';

	let { blob: ptc, ctx }: CampaignWidgetProps<CampaignPtc> = $props();
	const d = $derived(ptc?.dimCarcosa);
	const possessed = $derived(d?.possessedInvestigators ?? []);
	const LABEL: Record<string, () => string> = {
		prevented: m.campaign_ptc_dim_prevented,
		merged: m.campaign_ptc_dim_merged,
		hastur_has_you: m.campaign_ptc_dim_hastur_has_you
	};
	const endings = $derived(labelledEndings(d?.endings, LABEL, ctx.logOnly));

	/** The arrival-doom axis's values; the rest are the Hastur versions. */
	const DOOM: Record<string, () => string> = {
		'3': m.campaign_ptc_dim_doom_row3,
		'2': m.campaign_ptc_dim_doom_row2,
		'1': m.campaign_ptc_dim_doom_row1,
		'0': m.campaign_ptc_dim_doom_row0
	};
	const hasturs = $derived(
		versionRows(ctx, {
			label: (v) => m.campaign_ptc_hasturs_version_label({ version: v }),
			resolutionIds: versionResolutions(ctx),
			only: (v) => !DOOM[v]
		})
	);
	const doom = $derived(versionRows(ctx, { label: (v) => DOOM[v](), only: (v) => !!DOOM[v] }));
	const logFree = versionFromLog('dim_carcosa');
	const hasData = $derived(
		endings.some((e) => e.tally.total > 0) || hasVersionTable(ctx) || possessed.length > 0
	);
</script>

<ScenarioInfo {ctx} empty={hasData ? null : m.campaign_ptc_dim_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		<StatNumbers rows={[[{ tally: d?.possessed, label: m.campaign_ptc_dim_possessed() }]]} />
		{#if hasturs.length}
			<VersionBreakdown
				rows={hasturs}
				showSucceedFailed
				showXp
				logOnly={ctx.logOnly}
				versionFromLog={logFree}
			/>
		{/if}
		{#if doom.some((r) => r.plays?.total)}
			<VersionBreakdown
				rows={doom}
				title={m.campaign_ptc_dim_stranger_arrival_heading()}
				versionLabel={m.campaign_ptc_dim_doom_col_marks()}
				showSucceedFailed
				logOnly={ctx.logOnly}
				versionFromLog={logFree}
			/>
		{/if}
		{#if possessed.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_ptc_dim_possessed_heading()}</SectionLabel
				>
				<PtcCardDateList items={possessed} />
			</div>
		{/if}
	{/snippet}
</ScenarioInfo>
