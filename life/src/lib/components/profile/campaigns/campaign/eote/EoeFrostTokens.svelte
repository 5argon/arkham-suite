<!-- @component Frost tokens left in the chaos bag at the end of a won campaign: the plays with the fewest and with the most per difficulty, and the achievement waiting at each end. -->
<script lang="ts">
	import type { CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const recorded = $derived((eoe?.fewestFrost ?? []).some((d) => d.plays.length > 0));
</script>

<div class="space-y-4">
	{#if recorded}
		<RankedPlaysTable
			top={eoe?.fewestFrost ?? []}
			heading={m.campaign_eote_frost_fewest()}
			scoreLabel={m.campaign_eote_frost_col()}
		/>
		<RankedPlaysTable
			top={eoe?.mostFrost ?? []}
			heading={m.campaign_eote_frost_most()}
			scoreLabel={m.campaign_eote_frost_col()}
		/>
	{:else}
		<WidgetEmpty>{m.campaign_eote_frost_empty()}</WidgetEmpty>
	{/if}
	<WidgetAchievements
		achievements={achievementsOf(ctx, ['hell_froze_over', 'the_cold_never_bothered_me'])}
	/>
</div>
