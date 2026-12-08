<!-- @component The Heart of Madness, Part I: how many seals each play left active on The Gate of Y'quaa, and how often a seal was used improperly. -->
<script lang="ts">
	import { EOE_GATE_CODE, EOE_SEAL_COUNT, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		ScoreTrack,
		SectionLabel,
		StatNumbers,
		WidgetEmpty,
		WidgetNote
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const seals = $derived(eoe?.heartOfMadness);
	const placedPlays = $derived(
		Object.values(seals?.sealsPlaced ?? {}).reduce((n, t) => n + t.total, 0)
	);
	const reached = $derived(placedPlays > 0 || (seals?.improper.total ?? 0) > 0);
</script>

<ScenarioInfo {ctx} headerCards={[{ code: EOE_GATE_CODE }]} showPlays>
	{#snippet stats()}
		{#if reached && seals}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_eote_seals_heading()}</SectionLabel
				>
				<ScoreTrack max={EOE_SEAL_COUNT} scores={seals.sealsPlaced} />
			</div>
			<StatNumbers rows={[[{ tally: seals.improper, label: m.campaign_eote_seals_improper() }]]} />
			<WidgetNote>{m.campaign_eote_seals_note()}</WidgetNote>
		{:else}
			<WidgetEmpty>{m.campaign_eote_seals_empty()}</WidgetEmpty>
		{/if}
	{/snippet}
</ScenarioInfo>
