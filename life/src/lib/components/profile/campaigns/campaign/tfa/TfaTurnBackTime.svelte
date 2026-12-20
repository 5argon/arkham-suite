<!-- @component Turn Back Time: its two endings, sealing the Relic of Ages forever or unweaving the fabric of time. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const endings = $derived(labelledEndings(tfa?.turnBackTime.endings, ctx.family));
	const reached = $derived(endings.some((e) => e.tally.total > 0));
</script>

<ScenarioInfo
	{ctx}
	plays={tfa?.turnBackTime.reached ?? null}
	empty={reached ? null : m.campaign_tfa_turn_back_time_empty()}
>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
	{/snippet}
</ScenarioInfo>
