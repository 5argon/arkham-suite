<!-- @component Notable winning routes: the latest of each length and the latest to earn each route achievement, then the winning plays with the least time passed per difficulty. -->
<script lang="ts">
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import type { CampaignTsk, TskRankedPlay } from '$lib/campaign/campaigns/tsk/profile';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import RouteHighlightTable, { type RouteHighlightRow } from './RouteHighlightTable.svelte';
	import RoutingTrack from './RoutingTrack.svelte';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const withTime = (label: string, time: number | null | undefined) =>
		time != null ? `${label} (${time})` : label;

	const rows = $derived.by((): RouteHighlightRow[] => {
		const h = tsk?.routeHighlights;
		if (!h) return [];
		const achievements = getCampaignLog(ctx.family ?? 'tskc')?.en.achievements ?? {};
		return [
			...h.byLength.map(({ length, route }) => ({
				id: `len-${length}`,
				label: m.campaign_tsk_routes_scenarios_played({ count: length }),
				route
			})),
			...(ctx.config.hideAchievements === true
				? []
				: h.achievements.map(({ id, route }) => {
						const title = achievements[id]?.title ?? id;
						return {
							id: `ach-${id}`,
							label: id === 'speed_demon' ? withTime(title, route?.time) : title,
							route,
							description: achievements[id]?.text ?? ''
						};
					}))
		].map((r) => ({ ...r, lit: !!r.route }));
	});
</script>

{#if tsk?.routeHighlights.byLength.length}
	<div class="space-y-4">
		<RouteHighlightTable
			{rows}
			columns={[
				{ label: m.campaign_tsk_routes_col_highlight() },
				{ label: m.campaign_tsk_routes_col_route() }
			]}
		/>
		<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
		<RankedPlaysTable
			top={tsk.routeHighlights.fewestTime}
			heading={m.campaign_tsk_routes_fewest_time()}
			scoreLabel={m.campaign_tsk_routes_time_col()}
			extraLabel={m.campaign_tsk_routes_col_route()}
		>
			{#snippet extra(p)}<RoutingTrack route={(p as TskRankedPlay).route ?? null} />{/snippet}
		</RankedPlaysTable>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tsk_routes_empty()}</WidgetEmpty>
{/if}
