<!-- @component The Second Evening: who shared a dance, the plays with the most dance partners, Mother Rachel's doubts and Dancing Queen. -->
<script lang="ts">
	import { FHV_DANCERS, type CampaignFhv } from '$lib/campaign/campaigns/fhv';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, StatNumbers, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { fhvVillagerTiles } from './fhv-tiles';

	let { blob: fhv, ctx }: CampaignWidgetProps<CampaignFhv> = $props();

	const FHV_HELEN_CODE = '10703';

	const dance = $derived(fhv?.dance);
	const lit = (_: string, times: string) => m.campaign_fhv_dance_partner({ times });
	const none = () => m.campaign_fhv_dance_never();
	const tiles = $derived([
		...fhvVillagerTiles(FHV_DANCERS, (v) => fhv?.villagers[v]?.danced, lit, none),
		{
			...fhvVillagerTiles(['helen'], () => dance?.helen, lit, none)[0],
			// Helen has no portrait among the residents; her card art stands in.
			image: undefined,
			code: FHV_HELEN_CODE,
			label: m.campaign_fhv_dance_helen_name()
		}
	]);
</script>

{#if dance?.plays.total}
	<div class="space-y-4">
		<LitTileGrid {tiles} layout="flex" objectTop />
		<StatNumbers
			rows={[
				[
					{ tally: dance.plays, label: m.campaign_fhv_dance_plays() },
					{ tally: dance.rachelDoubts, label: m.campaign_fhv_dance_rachel_doubts() }
				]
			]}
		/>
		<RankedPlaysTable
			top={dance.mostPartners}
			heading={m.campaign_fhv_dance_most_heading()}
			scoreLabel={m.campaign_fhv_dance_col_partners()}
		/>
		<WidgetAchievements achievements={achievementsOf(ctx, ['dancing_queen'])} />
	</div>
{:else}
	<WidgetEmpty>{m.campaign_fhv_dance_empty()}</WidgetEmpty>
{/if}
