<!-- @component Undimensioned and Unseen: whether the townsfolk were calmed, the plays with the fewest broods escaped per difficulty, and the random basic weaknesses drawn at setup. -->
<script lang="ts">
	import type { CampaignDwl } from '$lib/campaign/campaigns/dwl';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import PlayCardList from '../PlayCardList.svelte';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();
	const weaknesses = $derived(ctx.logOnly ? [] : (dwl?.randomizedWeaknesses ?? []));
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			empty={m.campaign_dwl_broods_empty()}
			rows={[
				[
					{ tally: dwl?.townsfolk.calmed, label: m.campaign_dwl_townsfolk_calmed() },
					{ tally: dwl?.townsfolk.warned, label: m.campaign_dwl_townsfolk_warned() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={dwl?.fewestBroodsEscaped ?? []}
		heading={m.campaign_dwl_fewest_broods_heading()}
		scoreLabel={m.campaign_dwl_fewest_broods_col()}
	/>
	{#if weaknesses.length}
		<div>
			<SectionLabel variant="heading" align="center"
				>{m.campaign_dwl_weakness_heading()}</SectionLabel
			>
			<PlayCardList
				items={weaknesses}
				title={m.campaign_dwl_weakness_heading()}
				family="dwl"
				weaknessPool="undimensioned_and_unseen"
			/>
		</div>
	{/if}
</ScenarioInfo>
