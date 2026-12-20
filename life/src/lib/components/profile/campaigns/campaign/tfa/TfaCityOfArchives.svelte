<!-- @component The City of Archives: how the Yithian process went, worst to best, then captivity, and the decks that had to use the Body of a Yithian for the rest of the campaign. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayDeckList from '../PlayDeckList.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const c = $derived(tfa?.cityOfArchives);
</script>

<ScenarioInfo {ctx} showPlays>
	{#snippet stats()}
		<StatNumbers
			logOnly={ctx.logOnly}
			fadeZero
			empty={m.campaign_tfa_archives_empty()}
			rows={[
				{
					heading: m.campaign_tfa_archives_ladder_label(),
					stats: [
						{
							tally: c?.backfiredSpectacularly,
							label: m.campaign_tfa_archives_tier_spectacular()
						},
						{ tally: c?.backfired, label: m.campaign_tfa_archives_tier_backfired() },
						{ tally: c?.successful, label: m.campaign_tfa_archives_tier_successful() },
						{ tally: c?.perfected, label: m.campaign_tfa_archives_tier_perfected() }
					]
				},
				{
					heading: m.campaign_tfa_archives_captivity_heading(),
					stats: [
						{ tally: c?.cooperated, label: m.campaign_tfa_archives_cooperated() },
						{ tally: c?.resisted, label: m.campaign_tfa_archives_resisted() },
						{ tally: c?.memoriesExpunged, label: m.campaign_tfa_archives_expunged() }
					]
				},
				{
					nonLog: true,
					stats: [{ value: c?.yithianBodies.length, label: m.campaign_tfa_archives_aftermath() }]
				}
			]}
		/>
		{#if !ctx.logOnly && c?.yithianBodies.length}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_tfa_archives_bodies_heading()}</SectionLabel
				>
				<PlayDeckList items={c.yithianBodies} title={m.campaign_tfa_archives_bodies_heading()} />
			</div>
		{/if}
	{/snippet}
</ScenarioInfo>
