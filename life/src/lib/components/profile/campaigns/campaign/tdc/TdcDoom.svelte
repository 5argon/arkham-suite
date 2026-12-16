<!-- @component The Doom of Arkham: how the final stand was faced, each ending and the resolution it is with the achievements for finishing the campaign, which neighborhoods flooded, and the plays that ended with the fewest flooded per difficulty. -->
<script lang="ts">
	import { TDC_FLOODED, TDC_FLOODED_CODES, type CampaignTdc } from '$lib/campaign/campaigns/tdc';

	import { logText } from '$lib/campaign/records/campaign-log-source';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		LitTileGrid,
		SectionLabel,
		StatNumbers,
		type LitTile
	} from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();

	/** Horror in Clay, the Artifact The Doom of Arkham: Part I can give, as the other dive sites show
	 *  theirs. */
	const HORROR_IN_CLAY_CODE = '11688';
	/** The achievements for finishing or winning the campaign. */
	const ENDING_ACHIEVEMENTS = ['one_first_last_job', 'expertise'];

	const doom = $derived(tdc?.scenarios.the_doom_of_arkham ?? {});
	const plays = (key: string) => doom[`campaign_notes.${key}`];
	const endings = $derived(labelledEndings(tdc?.doomEndings, ctx.family));
	const floodTiles = $derived<LitTile[]>(
		TDC_FLOODED.map((id) => {
			const plays = tdc?.flooded[id];
			return {
				id,
				code: TDC_FLOODED_CODES[id],
				label: logText('tdc', `flooded_neighborhoods.${id}`),
				count: plays?.total ?? 0,
				detail: tallyDetail(plays, m.campaign_tdc_doom_flooded_dry, (times) =>
					m.campaign_tdc_doom_flooded_count({ times })
				)
			};
		})
	);
	const flooded = $derived(floodTiles.some((t) => t.count > 0));
	const stand = $derived(
		!!plays('stood_together')?.total || !!plays('your_allies_have_a_plan')?.total
	);
	const hasData = $derived(flooded || stand || endings.some((e) => e.tally.total));
</script>

<ScenarioInfo
	{ctx}
	achievements={ENDING_ACHIEVEMENTS}
	showPlays
	headerCards={[{ code: HORROR_IN_CLAY_CODE, objectTop: true }]}
	empty={hasData ? null : m.campaign_tdc_doom_empty()}
>
	{#snippet stats()}
		<StatNumbers
			rows={[
				{
					heading: m.campaign_tdc_doom_approach_heading(),
					stats: [
						{ tally: plays('stood_together'), label: m.campaign_tdc_doom_stood_together() },
						{ tally: plays('your_allies_have_a_plan'), label: m.campaign_tdc_doom_allies_plan() }
					]
				}
			]}
		/>
		<EndingsGrid
			{endings}
			campaignCode={ctx.family}
			heading={m.campaign_tdc_doom_endings_heading()}
		/>
	{/snippet}
	{#if flooded}
		<div>
			<SectionLabel variant="heading" align="center"
				>{m.campaign_tdc_doom_flooded_heading()}</SectionLabel
			>
			<LitTileGrid tiles={floodTiles} colsClass="grid-cols-4 @3xl:grid-cols-7" />
		</div>
	{/if}
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={tdc?.fewestFlooded ?? []}
		heading={m.campaign_tdc_doom_fewest_flooded()}
		scoreLabel={m.campaign_tdc_doom_flooded_col()}
	/>
</ScenarioInfo>
