<!-- @component The Midnight Masks: which of the six cultists were interrogated and which got away, the lifetime totals, and the plays that interrogated the most per difficulty. -->
<script lang="ts">
	import { NOTZ_CULTISTS, type CampaignNotz } from '$lib/campaign/campaigns/notz';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	import ScenarioInfo from '../ScenarioInfo.svelte';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';

	let { blob: notz, ctx }: CampaignWidgetProps<CampaignNotz> = $props();

	const mm = $derived(notz?.midnightMasks);
	const hunted = $derived(!!mm && mm.totalInterrogated + mm.totalEscaped > 0);
	/** One tile per cultist, lit by how often it was interrogated or got away. */
	const tilesFor = (
		pick: 'caught' | 'escaped',
		never: () => string,
		detail: (times: string) => string
	) =>
		NOTZ_CULTISTS.map((code) => {
			const t = mm?.perCultist[code]?.[pick];
			return { id: code, code, count: t?.total ?? 0, detail: tallyDetail(t, never, detail) };
		});
	const interrogated = $derived(
		tilesFor('caught', m.campaign_notz_cultist_never_interrogated, (times) =>
			m.campaign_notz_cultist_interrogated_detail({ times })
		)
	);
	const gotAway = $derived(
		tilesFor('escaped', m.campaign_notz_cultist_never_got_away, (times) =>
			m.campaign_notz_cultist_got_away_detail({ times })
		)
	);
</script>

<ScenarioInfo {ctx} empty={hunted || mm?.pastMidnight.total ? null : m.campaign_notz_masks_empty()}>
	{#snippet stats()}
		{#if hunted}
			<!-- Two 3-wide grids side by side need ~34rem; narrower, one above the other. -->
			<div class="@container">
				<div class="grid grid-cols-1 gap-4 @xl:grid-cols-2">
					<div>
						<SectionLabel variant="heading" align="center"
							>{m.campaign_notz_interrogated_heading()}</SectionLabel
						>
						<LitTileGrid tiles={interrogated} />
					</div>
					<div>
						<SectionLabel variant="heading" align="center"
							>{m.campaign_notz_got_away_heading()}</SectionLabel
						>
						<LitTileGrid tiles={gotAway} />
					</div>
				</div>
			</div>
		{/if}
		<StatNumbers
			rows={[
				[
					{ value: mm?.totalInterrogated, label: m.campaign_notz_total_interrogated() },
					{ tally: mm?.pastMidnight, label: m.campaign_notz_past_midnight() },
					{ value: mm?.totalEscaped, label: m.campaign_notz_total_escaped() }
				]
			]}
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={mm?.topInterrogations ?? []}
		heading={m.campaign_notz_most_interrogated_heading()}
		scoreLabel={m.campaign_notz_top_col_interrogated()}
		cardsLabel={m.campaign_notz_top_col_cultists()}
	/>
</ScenarioInfo>
