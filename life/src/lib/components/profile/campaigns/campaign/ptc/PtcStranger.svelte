<!-- @component The Stranger: the plays that chased him furthest per difficulty, and the most times he was defeated in one play of each scenario. -->
<script lang="ts">
	import type { CampaignPtc } from '$lib/campaign/campaigns/ptc';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		COUNT_ACCENT,
		CountWithBreakdown,
		SectionLabel,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioNameCell from '../ScenarioNameCell.svelte';
	import { ptcScenarioName } from './ptc-spine';

	let { blob: ptc, ctx }: CampaignWidgetProps<CampaignPtc> = $props();
	const highscores = $derived(ctx.logOnly ? [] : (ptc?.strangerHighscores ?? []));

	const highscoreColumns = [
		{ label: m.campaign_ptc_stranger_col_scenario() },
		{ label: m.campaign_ptc_stranger_col_defeats(), align: 'right' as const }
	];
</script>

<div class="space-y-4">
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={ptc?.mostStrangerMarks ?? []}
		heading={m.campaign_ptc_stranger_proximity_heading()}
		scoreLabel={m.campaign_ptc_stranger_col_marks()}
	/>
	{#if highscores.length}
		<div>
			<SectionLabel variant="heading">{m.campaign_ptc_stranger_highscore_heading()}</SectionLabel>
			<WidgetTable columns={highscoreColumns} rows={highscores} key={(s) => s.scenario}>
				{#snippet row(s)}
					<ScenarioNameCell
						scenarioId={s.scenario}
						name={ptcScenarioName(s.scenario)}
						faded={!s.max}
					/>
					<td class="{widgetTableCell} text-right tabular-nums">
						{#if s.max}
							<CountWithBreakdown
								value={s.max}
								byDifficulty={s.byDifficulty}
								format={String}
								class="{COUNT_ACCENT} font-semibold"
							/>
						{:else}
							<span class="text-primary-400">—</span>
						{/if}
					</td>
				{/snippet}
			</WidgetTable>
		</div>
	{/if}
</div>
