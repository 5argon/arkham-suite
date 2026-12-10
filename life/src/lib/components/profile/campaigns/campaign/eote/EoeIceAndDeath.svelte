<!-- @component Ice and Death: parts skipped, how the team got away, and the plays that reached the highest Shelter per difficulty with the achievement for Shelter 8. -->
<script lang="ts">
	import type { CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const ice = $derived(eoe?.iceAndDeath);
</script>

<div class="space-y-4">
	<StatNumbers
		logOnly={ctx.logOnly}
		empty={m.campaign_eote_ice_empty()}
		rows={[
			{
				nonLog: true,
				stats: [
					{ tally: ice?.skippedPart2, label: m.campaign_eote_ice_part2_skipped() },
					{ tally: ice?.skippedPart3, label: m.campaign_eote_ice_part3_skipped() }
				]
			},
			[{ tally: ice?.defeated, label: m.campaign_eote_ice_defeated_creatures() }],
			[
				{ tally: ice?.fled, label: m.campaign_eote_ice_fled() },
				{ tally: ice?.escaped, label: m.campaign_eote_ice_escaped() }
			]
		]}
	/>
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={eoe?.highestShelter ?? []}
		heading={m.campaign_eote_ice_highest_shelter()}
		scoreLabel={m.campaign_eote_ice_shelter_col()}
	/>
	<WidgetAchievements achievements={achievementsOf(ctx, ['safe_bet'])} />
</div>
