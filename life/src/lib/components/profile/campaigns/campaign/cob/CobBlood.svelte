<!-- @component The plays that finished the campaign with the fewest and the most [blood] tokens in the chaos bag per difficulty, and the achievements about [blood] tokens. -->
<script lang="ts">
	import type { CampaignCob } from '$lib/campaign/campaigns/cob';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: cob, ctx }: CampaignWidgetProps<CampaignCob> = $props();

	const BLOOD_ACHIEVEMENTS = ['dont_forget_your_ppe', 'bathed_in_blood', 'you_got_red_on_you'];
</script>

<div class="space-y-4">
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={cob?.fewestBlood ?? []}
		heading={m.campaign_cob_blood_fewest()}
		scoreLabel={m.campaign_cob_blood_col()}
	/>
	<RankedPlaysTable
		top={cob?.mostBlood ?? []}
		heading={m.campaign_cob_blood_most()}
		scoreLabel={m.campaign_cob_blood_col()}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, BLOOD_ACHIEVEMENTS)} />
</div>
