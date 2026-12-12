<!-- @component To the Forbidden Peaks: the scenario passport, then the supplies brought up the mountain (never crossed off) and those lost on the way (crossed off). -->
<script lang="ts">
	import { EOE_SUPPLIES, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, SectionLabel } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { entryText, litTiles, timesDetail } from './eote-tiles';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const label = entryText('supplies_recovered');
	const kept = $derived(
		litTiles(
			EOE_SUPPLIES,
			eoe?.suppliesKept,
			timesDetail(m.campaign_eote_peaks_kept_times, m.campaign_eote_peaks_never_kept),
			label
		)
	);
	const lost = $derived(
		litTiles(
			EOE_SUPPLIES,
			eoe?.suppliesLost,
			timesDetail(m.campaign_eote_peaks_lost_times, m.campaign_eote_peaks_never_lost),
			label
		)
	);
	const any = $derived([...kept, ...lost].some((t) => t.count));
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		{#if any}
			<div class="space-y-2">
				<SectionLabel>{m.campaign_eote_peaks_kept()}</SectionLabel>
				<LitTileGrid rows={[kept]} />
			</div>
			<div class="space-y-2">
				<SectionLabel>{m.campaign_eote_peaks_lost()}</SectionLabel>
				<LitTileGrid rows={[lost]} />
			</div>
		{/if}
	{/snippet}
</ScenarioInfo>
