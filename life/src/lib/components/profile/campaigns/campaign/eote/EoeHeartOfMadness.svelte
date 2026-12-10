<!-- @component The Heart of Madness, Part I: the plays that left the most seals active on The Gate of Y'quaa per difficulty, and how often a seal was used improperly. -->
<script lang="ts">
	import { EOE_GATE_CODE, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, WidgetEmpty, WidgetNote } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const seals = $derived(eoe?.heartOfMadness);
	const reached = $derived(
		(seals?.mostSeals ?? []).some((d) => d.plays.length > 0) || (seals?.improper.total ?? 0) > 0
	);
</script>

<ScenarioInfo {ctx} headerCards={[{ code: EOE_GATE_CODE }]} showPlays>
	{#snippet stats()}
		{#if reached && seals}
			<RankedPlaysTable
				top={seals.mostSeals}
				heading={m.campaign_eote_seals_most()}
				scoreLabel={m.campaign_eote_seals_heading()}
			/>
			<StatNumbers rows={[[{ tally: seals.improper, label: m.campaign_eote_seals_improper() }]]} />
			<WidgetNote>{m.campaign_eote_seals_note()}</WidgetNote>
		{:else}
			<WidgetEmpty>{m.campaign_eote_seals_empty()}</WidgetEmpty>
		{/if}
	{/snippet}
</ScenarioInfo>
