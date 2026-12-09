<!-- @component Threads of Fate: each decision's two sides in book order, the plays forging their own path toward Turn Back Time, each act deck by the stage it reached, and the plays that completed the most act decks per difficulty. -->
<script lang="ts">
	import {
		TFA_ACT_STAGES,
		type CampaignTfa,
		type TfaActStage,
		type TfaFork
	} from '$lib/campaign/campaigns/tfa';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import {
		SectionLabel,
		StatNumbers,
		TimesCount,
		WidgetTable,
		widgetTableCell,
		type StatGroup
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: tfa, ctx }: CampaignWidgetProps<CampaignTfa> = $props();

	/** Each fork's two sides, as the log (or the Extra question) words them. */
	const SIDES: Record<TfaFork['id'], [() => string, () => string]> = {
		relic: [m.campaign_tfa_branch_relic_a, m.campaign_tfa_branch_relic_b],
		ichtaca: [m.campaign_tfa_branch_ichtaca_a, m.campaign_tfa_branch_ichtaca_b],
		bond: [m.campaign_tfa_branch_bond_a, m.campaign_tfa_branch_bond_b],
		alejandro: [m.campaign_tfa_branch_alejandro_a, m.campaign_tfa_branch_alejandro_b]
	};

	const t = $derived(tfa?.threadsOfFate);
	const STAGE: Record<TfaActStage, () => string> = {
		act_1: m.campaign_tfa_act_stage_1,
		act_2: m.campaign_tfa_act_stage_2,
		act_3: m.campaign_tfa_act_stage_3,
		completed: m.campaign_tfa_act_stage_completed
	};
	const deckLabel = (deck: string) => `${deck[0]}/${deck[1]}`;
	const actColumns = [
		{ label: m.campaign_tfa_act_col_deck() },
		...TFA_ACT_STAGES.map((s) => ({ label: STAGE[s](), align: 'right' as const }))
	];
	const rows = $derived<StatGroup[]>([
		...(t?.forks ?? []).map((f) => ({
			...(f.nonLog ? { nonLog: true } : {}),
			stats: [
				{ tally: f.a, label: SIDES[f.id][0]() },
				{ tally: f.b, label: SIDES[f.id][1]() }
			]
		})),
		{ stats: [{ tally: t?.forgingOwnPath, label: m.campaign_tfa_branch_path_forge() }] }
	]);
</script>

<ScenarioInfo {ctx} showPlays>
	{#snippet stats()}
		<StatNumbers logOnly={ctx.logOnly} empty={m.campaign_tfa_threads_empty()} {rows} />
		{#if t?.actDecks.some((d) => Object.values(d.stages).some((s) => s.total > 0))}
			<div>
				<SectionLabel variant="heading" align="center">{m.campaign_tfa_act_heading()}</SectionLabel>
				<WidgetTable columns={actColumns} rows={t.actDecks} key={(d) => d.deck}>
					{#snippet row(d)}
						<td class="{widgetTableCell} font-semibold text-black dark:text-white"
							>{deckLabel(d.deck)}</td
						>
						{#each TFA_ACT_STAGES as stage (stage)}
							<td class="{widgetTableCell} text-right tabular-nums">
								<TimesCount
									tally={d.stages[stage]}
									label="{deckLabel(d.deck)} — {STAGE[stage]()}"
								/>
							</td>
						{/each}
					{/snippet}
				</WidgetTable>
			</div>
		{/if}
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={t?.mostCompleted ?? []}
		heading={m.campaign_tfa_act_most_heading()}
		scoreLabel={m.campaign_tfa_act_col_completed()}
	/>
</ScenarioInfo>
