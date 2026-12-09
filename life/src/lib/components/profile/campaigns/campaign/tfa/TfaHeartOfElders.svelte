<!-- @component Heart of the Elders: how often Part 1 was replayed, whom you consulted to find the way, and Poisoned gained over both parts. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, type StatGroup } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { poisonedStat, replayGroup } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const h = $derived(tfa?.heartOfElders);
	const rows = $derived<StatGroup[]>([
		replayGroup(h?.replays),
		{
			heading: m.campaign_tfa_hote_heading(),
			nonLog: true,
			stats: [
				{ tally: h?.consultIchtaca, label: m.campaign_tfa_hote_ichtaca() },
				{ tally: h?.consultAlejandro, label: m.campaign_tfa_hote_alejandro() },
				{ tally: h?.consultJournal, label: m.campaign_tfa_hote_journal() },
				{ tally: h?.consultNothing, label: m.campaign_tfa_hote_nothing() }
			]
		},
		{
			nonLog: true,
			stats: [poisonedStat(tfa, 'heart_of_the_elders')]
		}
	]);
</script>

<ScenarioInfo {ctx} showPlays>
	{#snippet stats()}
		<StatNumbers
			logOnly={ctx.logOnly}
			empty={ctx.logOnly ? undefined : m.campaign_tfa_hote_empty()}
			{rows}
		/>
	{/snippet}
</ScenarioInfo>
