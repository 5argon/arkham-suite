<!-- @component The 26 alien glyphs by the scenario that translates them, lit once translated, their two achievements, and the plays that translated the most per difficulty. -->
<script lang="ts">
	import { TDC_GLYPHS_BY_SCENARIO, type CampaignTdc } from '$lib/campaign/campaigns/tdc';
	import { scenarioName } from '$lib/campaign/records/campaign-log-source';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import TdcGlyphRow from './TdcGlyphRow.svelte';

	let { blob: tdc, ctx }: CampaignWidgetProps<CampaignTdc> = $props();
	const ACHIEVEMENTS = ['alien_grad', 'alien_dropout'];

	const rows = $derived(
		TDC_GLYPHS_BY_SCENARIO.map(({ scenario, ids }) => ({
			scenario,
			ids,
			label: scenarioName('tdc', scenario),
			progress: m.campaign_count_of({
				shown: tdc?.glyphs.byScenario[scenario] ?? 0,
				total: ids.length
			})
		}))
	);
</script>

{#if tdc?.glyphs.everCollected}
	<!-- The seven dive sites side by side where the row allows. -->
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-3 @xl:grid-cols-2 @4xl:grid-cols-4">
			{#each rows as r (r.scenario)}
				<div>
					<SectionLabel sub={r.progress}>{r.label}</SectionLabel>
					<TdcGlyphRow {tdc} ids={r.ids} />
				</div>
			{/each}
		</div>
	</div>
	<div class="mt-4 space-y-4">
		<WidgetAchievements achievements={achievementsOf(ctx, ACHIEVEMENTS)} />
		<RankedPlaysTable
			top={tdc.glyphs.mostTranslated}
			heading={m.campaign_tdc_glyphs_most()}
			scoreLabel={m.campaign_tdc_glyphs_col()}
		/>
	</div>
{:else}
	<WidgetEmpty>{m.campaign_tdc_glyphs_empty()}</WidgetEmpty>
	<WidgetAchievements achievements={achievementsOf(ctx, ACHIEVEMENTS)} />
{/if}
