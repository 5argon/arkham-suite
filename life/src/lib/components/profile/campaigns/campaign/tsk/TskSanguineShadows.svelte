<!-- @component Sanguine Shadows: the Sanguine Watcher confronted, and the plays that kept the most targets (1 XP each) per difficulty with their route. -->
<script lang="ts">
	import type { CampaignTsk, TskRankedPlay } from '$lib/campaign/campaigns/tsk/profile';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import RoutingTrack from './RoutingTrack.svelte';
	import TskScenarioInfo from './TskScenarioInfo.svelte';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const watcher = $derived(tsk?.sanguineWatcher ?? null);
</script>

<TskScenarioInfo blob={tsk} {ctx}>
	{#snippet stats()}
		{#if watcher}
			<StatNumbers
				rows={[
					[
						{ tally: watcher.confronted, label: m.campaign_tsk_sanguine_boss_total() },
						{ tally: watcher.tookDown, label: m.campaign_tsk_sanguine_boss_tookdown() },
						{ tally: watcher.tormentContinues, label: m.campaign_tsk_sanguine_boss_torment() }
					]
				]}
			/>
		{/if}
	{/snippet}
	<!-- The count of targets kept is an Extra answer, left out under log-only. -->
	{#if tsk && !ctx.logOnly}
		<RankedPlaysTable
			top={tsk.mostTargets}
			heading={m.campaign_tsk_sanguine_targets_most()}
			scoreLabel={m.campaign_tsk_sanguine_targets_col()}
			extraLabel={m.campaign_tsk_routes_col_route()}
		>
			{#snippet extra(p)}<RoutingTrack
					route={(p as TskRankedPlay).route ?? null}
					highlight={ctx.scenario ?? undefined}
				/>{/snippet}
		</RankedPlaysTable>
	{/if}
</TskScenarioInfo>
