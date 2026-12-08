<!-- @component Weaver of the Cosmos: the ending each play reached (the bridge destroyed and then the dreamers' fate, or the bridge completed) and what happened along the way. -->
<script lang="ts">
	import type { CampaignTdeb } from '$lib/campaign/campaigns/tdeb';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdeb, ctx }: CampaignWidgetProps<CampaignTdeb> = $props();

	const LABEL: Record<string, () => string> = {
		returned: m.campaign_tdeb_weaver_returned,
		still: m.campaign_tdeb_weaver_still,
		never: m.campaign_tdeb_weaver_never,
		completed: m.campaign_tdeb_weaver_completed
	};
	const w = $derived(tdeb?.weaver);
	const endings = $derived(labelledEndings(w?.endings, LABEL));
	const rows = $derived([
		{
			heading: m.campaign_tdeb_weaver_details_heading(),
			stats: [
				{ tally: w?.trappedInRealm, label: m.campaign_tdeb_weaver_trapped() },
				{ tally: w?.spiderQueen, label: m.campaign_tdeb_weaver_spider() }
			]
		}
	]);
	const reached = $derived(
		endings.some((e) => e.tally.total > 0) || rows.some((r) => r.stats.some((s) => s.tally?.total))
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_tdeb_weaver_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		<StatNumbers {rows} />
	{/snippet}
</ScenarioInfo>
