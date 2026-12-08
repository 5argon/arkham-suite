<!-- @component Shattered Aeons: the endings reached, including the rewind that opens Turn Back Time. -->
<script lang="ts">
	import type { CampaignTfa } from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { TFA_CARD } from './tfa-shared';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	const LABEL: Record<string, () => string> = {
		mended: m.campaign_tfa_aeons_mended,
		serpents: m.campaign_tfa_aeons_serpents,
		yithians: m.campaign_tfa_aeons_yithians,
		sealed: m.campaign_tfa_aeons_sealed,
		unwoven: m.campaign_tfa_aeons_unwoven
	};
	const endings = $derived(labelledEndings(tfa?.shatteredAeons.endings, LABEL));
	const reached = $derived(endings.some((e) => e.tally.total > 0));
</script>

<ScenarioInfo
	{ctx}
	showPlays
	headerCards={[TFA_CARD.relic, TFA_CARD.yig]}
	empty={reached ? null : m.campaign_tfa_aeons_empty()}
>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_tfa_aeons_heading()} />
	{/snippet}
</ScenarioInfo>
