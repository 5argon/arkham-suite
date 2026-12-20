<!-- @component The epilogue tally: its verdicts, the plays with the most Foundation Trust over Cell Deception per difficulty with the achievement for a permanent position, and how often each entry was recorded. -->
<script lang="ts">
	import type { CampaignTsk, TskRankedPlay } from '$lib/campaign/campaigns/tsk/profile';
	import {
		TSK_CELL_DECEPTION,
		TSK_FOUNDATION_TRUST,
		type TallyEntry
	} from '$lib/campaign/campaigns/tsk/rules';
	import type { Tally } from '$lib/campaign/utils/tally';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import TskCountList from './TskCountList.svelte';
	import { tskTallyLabel } from './tsk-labels';

	let { blob: tsk, ctx }: CampaignWidgetProps<CampaignTsk> = $props();

	const entries = (list: TallyEntry[], plays: Record<string, Tally> | undefined) =>
		list.map((e) => ({ id: e.id, label: tskTallyLabel(e), tally: plays?.[e.id] }));
	const trustRows = $derived(entries(TSK_FOUNDATION_TRUST, tsk?.foundationTrustTally));
	const deceptionRows = $derived(entries(TSK_CELL_DECEPTION, tsk?.cellDeceptionTally));

	const anyData = $derived(
		!!tsk &&
			(trustRows.some((r) => r.tally?.total) ||
				deceptionRows.some((r) => r.tally?.total) ||
				tsk.epilogue.permanent.total > 0 ||
				tsk.epilogue.dismantled.total > 0)
	);
</script>

{#if tsk && anyData}
	<div class="@container space-y-4">
		<StatNumbers
			rows={[
				[
					{ tally: tsk.epilogue.permanent, label: m.campaign_tsk_outcome_permanent() },
					{ tally: tsk.epilogue.dismantled, label: m.campaign_tsk_outcome_dismantled() }
				]
			]}
		/>
		<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
		<RankedPlaysTable
			top={tsk.mostTrustOverDeception}
			heading={m.campaign_tsk_trust_margin_most()}
			scoreLabel={m.campaign_tsk_trust_margin_col()}
			extraLabel={m.campaign_tsk_trust_sides_col()}
		>
			{#snippet extra(p)}{@const r = p as TskRankedPlay}<span
					class="text-black tabular-nums dark:text-white"
					>{m.campaign_tsk_trust_sides({ trust: r.trust ?? 0, deception: r.deception ?? 0 })}</span
				>{/snippet}
		</RankedPlaysTable>
		<WidgetAchievements achievements={achievementsOf(ctx, ['badge'])} />
		<div class="grid grid-cols-1 gap-4 @sm:grid-cols-2">
			<TskCountList rows={trustRows}>
				{#snippet heading()}{m.campaign_tsk_ft_heading()}{/snippet}
			</TskCountList>
			<TskCountList rows={deceptionRows}>
				{#snippet heading()}{m.campaign_tsk_cd_heading()}{/snippet}
			</TskCountList>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tsk_ftcd_empty()}</WidgetEmpty>
{/if}
