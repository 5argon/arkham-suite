<!-- @component Blood Money: Priscilla Thomas walking away from the deal, how the campaign ended with the achievements for finishing it, the epilogue read after it, and its plays split by difficulty and player count. -->
<script lang="ts">
	import { COB_PRISCILLA_CODE, type CampaignCob } from '$lib/campaign/campaigns/cob';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { endingLabel } from '$lib/campaign/records/campaign-log-source';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import CobVersionTables from './CobVersionTables.svelte';

	let { blob: cob, ctx }: CampaignWidgetProps<CampaignCob> = $props();

	/** The achievements for finishing the campaign, whichever way it ended. */
	const FINISH_ACHIEVEMENTS = ['waterfront_wet_work', 'its_part_of_my_backstory'];
	const b = $derived(cob?.bloodMoney);
	const e = $derived(cob?.epilogue);
	/** Resolution 2's ending has no note of its own; the log words it like the loss. */
	const LABEL: Record<string, () => string> = {
		failedButWon: () => endingLabel('cob', 'failed_to_stop_the_children_of_blood') ?? ''
	};
	const endings = $derived(labelledEndings(cob?.endings, ctx.family, LABEL, ctx.logOnly));
	const hasData = $derived(
		endings.some((x) => x.tally.total > 0) || !!b?.priscillaWalkedAway.total
	);
</script>

<ScenarioInfo
	{ctx}
	achievements={FINISH_ACHIEVEMENTS}
	headerCards={[{ code: COB_PRISCILLA_CODE, label: m.campaign_cob_priscilla(), objectTop: true }]}
	empty={hasData ? null : m.campaign_cob_money_empty()}
>
	{#snippet stats()}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_cob_priscilla(),
					keepEmpty: true,
					stats: [{ tally: b?.priscillaWalkedAway, label: m.campaign_cob_priscilla_walked_away() }]
				}
			]}
		/>
		<EndingsGrid {endings} campaignCode={ctx.family} heading={m.campaign_cob_end_heading()} />
	{/snippet}
	{#if hasData}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_cob_epilogue_heading(),
					stats: [
						{ tally: e?.arkhamRecovers, label: m.campaign_cob_epilogue_recovers() },
						{ tally: e?.rumorsReturn, label: m.campaign_cob_epilogue_rumors() },
						{ tally: e?.juliaSeenAgain, label: m.campaign_cob_epilogue_julia() }
					]
				}
			]}
		/>
	{/if}
	<CobVersionTables {ctx} />
</ScenarioInfo>
