<!-- @component The Unspeakable Oath: how the asylum was left, its Act 2 versions, and who went insane there. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';
	import PlayCardList from '../PlayCardList.svelte';
	import PtcScenarioInfo from './PtcScenarioInfo.svelte';
	import { DC_TINT } from './ptc-spine';

	let { blob: ptc, ctx }: CampaignWidgetProps<CampaignPtc> = $props();
	const o = $derived(ptc?.unspeakableOath);
	const insane = $derived(ctx.logOnly ? [] : (o?.insaneInvestigators ?? []));
	const LABEL: Record<string, () => string> = {
		I: m.campaign_ptc_oath_version_1,
		II: m.campaign_ptc_oath_version_2
	};
	const asylum = $derived([
		{ tally: o?.escaped, label: m.campaign_ptc_oath_escaped() },
		{ tally: o?.attacked, label: m.campaign_ptc_oath_attacked() },
		{ tally: o?.partyClaimed, label: m.campaign_ptc_oath_party_claimed() }
	]);
	const hasData = $derived(
		asylum.some((s) => s.tally?.total) || hasVersionTable(ctx) || insane.length > 0
	);
</script>

<PtcScenarioInfo blob={ptc} {ctx} empty={hasData ? null : m.campaign_ptc_oath_empty()}>
	{#snippet stats()}
		<StatNumbers rows={[asylum]} />
		<ScenarioVersionTable
			{ctx}
			title={m.campaign_ptc_oath_versions_title()}
			label={(v) => LABEL[v]?.() ?? v}
			accent={(v) => DC_TINT[v === 'I' ? 'conviction' : 'doubt']}
			showSucceedFailed
			showXp
		/>
		{#if insane.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_ptc_oath_insane_heading()}</SectionLabel
				>
				<PlayCardList title={m.campaign_ptc_oath_insane_heading()} items={insane} />
			</div>
		{/if}
	{/snippet}
</PtcScenarioInfo>
