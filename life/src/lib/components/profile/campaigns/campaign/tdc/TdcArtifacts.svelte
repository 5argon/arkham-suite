<!-- @component The six eldritch artifacts, lit by plays that recovered each, their two achievements, and the plays that earned the most per difficulty. -->
<script lang="ts">
	import { TDC_ARTIFACT_CODES, TDC_ARTIFACTS, type CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { logText } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, WidgetEmpty, type LitTile } from '$lib/components/profile/_primitives';
	import { nTimes, tallyDetail } from '$lib/campaign/utils/difficulty';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();

	const tiles = $derived<LitTile[]>(
		TDC_ARTIFACTS.map((id) => {
			const earned = tdc?.artifacts.earned[id];
			const kept = tdc?.artifacts.kept[id]?.total ?? 0;
			return {
				id,
				code: TDC_ARTIFACT_CODES[id],
				label: logText('tdc', `artifacts_earned.${id}`),
				count: earned?.total ?? 0,
				detail: tallyDetail(earned, m.campaign_tdc_artifact_not_yet, (times) =>
					kept
						? m.campaign_tdc_artifact_earned_kept({ times, kept: nTimes(kept) })
						: m.campaign_tdc_artifact_earned({ times })
				)
			};
		})
	);
</script>

{#if tdc?.artifacts.everEarned}
	<div class="space-y-4">
		<LitTileGrid {tiles} colsClass="grid-cols-3 @3xl:grid-cols-6" />
		<WidgetAchievements achievements={achievementsOf(ctx, ['powers_combined', 'empty_handed'])} />
		<RankedPlaysTable
			top={tdc.artifacts.mostEarned}
			heading={m.campaign_tdc_artifacts_most()}
			scoreLabel={m.campaign_tdc_artifacts_col()}
			cardsLabel={m.campaign_tdc_artifacts_cards_col()}
		/>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tdc_artifacts_empty()}</WidgetEmpty>
	<WidgetAchievements achievements={achievementsOf(ctx, ['powers_combined', 'empty_handed'])} />
{/if}
