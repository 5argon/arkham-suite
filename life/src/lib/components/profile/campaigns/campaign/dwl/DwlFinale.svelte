<!-- @component Lost in Time and Space: the finale's endings and the epilogue read after a win. -->
<script lang="ts">
	import type { CampaignDwl } from '$lib/campaign/campaigns/dwl';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();

	const LABEL: Record<string, () => string> = {
		fled: m.campaign_dwl_finale_fled,
		closed: m.campaign_dwl_finale_closed,
		became_one: m.campaign_dwl_finale_became_one
	};
	const endings = $derived(labelledEndings(dwl?.finaleEndings, LABEL));
	const e = $derived(dwl?.epilogue);
	const reached = $derived(
		endings.some((x) => x.tally.total > 0) || !!e?.peaceful.total || !!e?.ominous.total
	);
</script>

<ScenarioInfo {ctx} empty={reached ? null : m.campaign_dwl_finale_empty()}>
	{#snippet stats()}
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_endings_heading()} />
		<StatNumbers
			logOnly={ctx.logOnly}
			rows={[
				{
					nonLog: true,
					stats: [{ tally: dwl?.wonLostForever, label: m.campaign_dwl_finale_lost_forever() }]
				},
				{
					heading: m.campaign_dwl_epilogue_heading(),
					stats: [
						{ tally: e?.peaceful, label: m.campaign_dwl_epilogue_peaceful() },
						{ tally: e?.ominous, label: m.campaign_dwl_epilogue_ominous() }
					]
				}
			]}
		/>
	{/snippet}
</ScenarioInfo>
