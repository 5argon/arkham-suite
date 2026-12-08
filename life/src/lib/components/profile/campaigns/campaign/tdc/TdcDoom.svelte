<!-- @component The Doom of Arkham: how the final stand was faced, each ending and the resolution it is, and which neighborhoods flooded. -->
<script lang="ts">
	import { TDC_FLOODED, type CampaignTdc } from '$lib/campaign/campaigns/tdc';

	import { logText } from '$lib/campaign/records/campaign-log-source';
	import { tallyDetail } from '$lib/campaign/utils/difficulty';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		LitTileGrid,
		SectionLabel,
		StatNumbers,
		WidgetNote,
		type LitTile
	} from '$lib/components/profile/_primitives';

	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();

	/** Cthulhu (Ancient Evil), the enemy of The Doom of Arkham: Part II. */
	const CTHULHU_CODE = '11701';

	const doom = $derived(tdc?.scenarios.the_doom_of_arkham ?? {});
	const plays = (key: string) => doom[`campaign_notes.${key}`];
	const LABEL: Record<string, () => string> = {
		banished: m.campaign_tdc_ending_banished,
		driven_away: m.campaign_tdc_ending_driven_away,
		ruins: m.campaign_tdc_ending_ruins,
		annihilated: m.campaign_tdc_ending_annihilated
	};
	const endings = $derived(labelledEndings(tdc?.doomEndings, LABEL));
	const floodTiles = $derived<LitTile[]>(
		TDC_FLOODED.map((id) => {
			const plays = tdc?.flooded[id];
			return {
				id,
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
	showPlays
	headerCards={[{ code: CTHULHU_CODE, tone: 'danger', objectTop: true }]}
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
		{#if flooded}
			<div>
				<SectionLabel variant="heading" align="center"
					>{m.campaign_tdc_doom_flooded_heading()}</SectionLabel
				>
				<LitTileGrid tiles={floodTiles} colsClass="grid-cols-4 @3xl:grid-cols-7" />
			</div>
		{/if}
		<WidgetNote>{m.campaign_tdc_doom_note()}</WidgetNote>
	{/snippet}
</ScenarioInfo>
