<!-- @component Queen of Ash: each ending and the resolution it is, and the Collector reward card. -->
<script lang="ts">
	import { BOA_ELOKOSS_CODE, type CampaignBoa } from '$lib/campaign/campaigns/boa';

	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { COLLECTOR_CODE } from '$lib/campaign/rewards/reward-defs';
	import { RewardLine } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: boa, ctx }: CampaignWidgetProps<CampaignBoa> = $props();

	const q = $derived(boa?.queenOfAsh);
	const endings = $derived(labelledEndings(q?.endings, ctx.family));
	const reached = $derived(endings.some((e) => e.tally.total > 0));
</script>

<ScenarioInfo
	{ctx}
	headerCards={[{ code: BOA_ELOKOSS_CODE, tone: 'danger', objectTop: true }]}
	empty={reached ? null : m.campaign_boa_queen_empty()}
>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_boa_queen_heading()} />
		<RewardLine code={COLLECTOR_CODE} tally={q?.collector} />
	{/snippet}
</ScenarioInfo>
