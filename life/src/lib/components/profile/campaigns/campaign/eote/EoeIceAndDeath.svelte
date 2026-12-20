<!-- @component Ice and Death: parts skipped, how the team got away, each part's resolutions, the plays that reached the highest Shelter per difficulty with the achievement for Shelter 8, and the supplies recovered. -->
<script lang="ts">
	import { EOE_SUPPLIES, type CampaignEoe } from '$lib/campaign/campaigns/eoe';
	import {
		loadCampaignLog,
		scenarioName,
		sectionTitle
	} from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { LitTileGrid, SectionLabel, StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioPartsTable from '../ScenarioPartsTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import { entryText, litTiles, timesDetail } from './eote-tiles';

	let { blob: eoe, ctx }: CampaignWidgetProps<CampaignEoe> = $props();

	const ice = $derived(eoe?.iceAndDeath);

	/** "Part I" of "Ice and Death, Part I", as campaign-data names it. */
	const whole = scenarioName('eoe', 'ice_and_death');
	const parts = ['ice_and_death_part_1', 'ice_and_death_part_2', 'ice_and_death_part_3'].map(
		(scenario) => {
			const name = scenarioName('eoe', scenario);
			return {
				scenario,
				label: name.startsWith(`${whole}, `) ? name.slice(whole.length + 2) : name
			};
		}
	);

	const log = loadCampaignLog('eoe');
	const suppliesTitle = log ? sectionTitle(log, 'supplies_recovered') : '';
	const supplies = $derived(
		litTiles(
			EOE_SUPPLIES,
			eoe?.suppliesRecovered,
			timesDetail(m.campaign_eote_item_recovered, m.campaign_eote_item_never_recovered),
			entryText('supplies_recovered')
		)
	);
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
	<ScenarioPartsTable {ctx} {parts} />
	<!-- Every tracked difficulty's 3 ranks, empty ones included. -->
	<RankedPlaysTable
		top={eoe?.highestShelter ?? []}
		heading={m.campaign_eote_ice_highest_shelter()}
		scoreLabel={m.campaign_eote_ice_shelter_col()}
	/>
	{#if supplies.some((t) => t.count)}
		<div class="space-y-2">
			<SectionLabel>{suppliesTitle}</SectionLabel>
			<LitTileGrid rows={[supplies]} />
		</div>
	{/if}
	<WidgetAchievements achievements={achievementsOf(ctx, ['safe_bet'])} />
</div>
