<!-- @component The Doom of Eztli: who recovered the Relic, how often it was replayed, the Harbinger's first wounds and Poisoned gained. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, type StatGroup } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { poisonedStat, replayGroup, TFA_CARD } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const e = $derived(tfa?.doomOfEztli);
	const rows = $derived<StatGroup[]>([
		{
			heading: m.campaign_tfa_eztli_relic_heading(),
			stats: [
				{ tally: e?.investigatorsRelic, label: m.campaign_tfa_eztli_investigators_relic() },
				{ tally: e?.alejandroRelic, label: m.campaign_tfa_eztli_alejandro_relic() }
			]
		},
		// Replays, Harbinger damage and Poisoned are Extra inputs.
		replayGroup(e?.replays),
		{
			nonLog: true,
			stats: [
				{ value: tfa?.harbinger.eztli.max, label: m.campaign_tfa_eztli_harbinger() },
				poisonedStat(tfa, 'the_doom_of_eztli')
			]
		}
	]);
</script>

<ScenarioInfo {ctx} showPlays headerCards={[TFA_CARD.harbinger]}>
	{#snippet stats()}
		<StatNumbers logOnly={ctx.logOnly} empty={m.campaign_tfa_eztli_empty()} {rows} />
	{/snippet}
</ScenarioInfo>
