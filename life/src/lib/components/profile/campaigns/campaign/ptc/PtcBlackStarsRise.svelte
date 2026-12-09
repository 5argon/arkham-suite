<!-- @component Black Stars Rise: the path opened and the random basic weaknesses drawn at setup. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayCardList from '../PlayCardList.svelte';
	import PtcScenarioInfo from './PtcScenarioInfo.svelte';

	let { blob: ptc, ctx }: CampaignWidgetProps<CampaignPtc> = $props();
	const b = $derived(ptc?.blackStarsRise);
	const weaknesses = $derived(ctx.logOnly ? [] : (b?.randomizedWeaknesses ?? []));
	const path = $derived([
		{ tally: b?.pathAbove, label: m.campaign_ptc_bsr_above() },
		{ tally: b?.pathBelow, label: m.campaign_ptc_bsr_below() },
		{ tally: b?.carcosaMerged, label: m.campaign_ptc_bsr_merged() }
	]);
	const hasData = $derived(path.some((s) => s.tally?.total) || weaknesses.length > 0);
</script>

<PtcScenarioInfo blob={ptc} {ctx} empty={hasData ? null : m.campaign_ptc_bsr_empty()}>
	{#snippet stats()}
		<StatNumbers rows={[path]} />
		{#if weaknesses.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_ptc_bsr_weakness_heading()}</SectionLabel
				>
				<PlayCardList
					title={m.campaign_ptc_bsr_weakness_heading()}
					items={weaknesses}
					family="ptc"
					weaknessPool="black_stars_rise"
				/>
			</div>
		{/if}
	{/snippet}
</PtcScenarioInfo>
