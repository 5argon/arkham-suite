import type { CampaignTsk } from '$lib/campaign/campaigns/tsk/profile';
import type { Stat, StatGroup } from '$lib/components/profile/_primitives';
import * as m from '$lib/paraglide/messages.js';

type StatRows = (Stat[] | StatGroup)[];

export interface ScenarioStats {
	rows: StatRows;
	/** Titled blocks under the rows. */
	sections?: { heading: string; rows: StatRows }[];
}

/** The stats under a scenario's passport; a scenario without an entry shows the passport alone. */
export const TSK_SCENARIO_STATS: Record<
	string,
	(tsk: CampaignTsk, logOnly: boolean) => ScenarioStats
> = {
	on_thin_ice: ({ onThinIce: o }, logOnly) => ({
		rows: [
			[
				...(logOnly
					? []
					: [
							{ tally: o.deal, label: m.campaign_tsk_onthinice_deal() },
							{ tally: o.refused, label: m.campaign_tsk_onthinice_refused() }
						]),
				{ tally: o.thorneDisappeared, label: m.campaign_tsk_onthinice_disappeared() },
				{ tally: o.neverHappened, label: m.campaign_tsk_onthinice_never() }
			]
		]
	}),
	shades_of_suffering: ({ shadesOfSuffering: s }) => ({
		rows: [
			{
				keepEmpty: true,
				stats: [
					{ tally: s.tzuUnderYourSway, label: m.campaign_tsk_shades_tzu_yours() },
					{ tally: s.tzuHasYouUnderHerSway, label: m.campaign_tsk_shades_tzu_hers() }
				]
			}
		]
	}),
	without_a_trace: ({ withoutATrace: w, deadAndGone: d }) => ({
		rows: [
			{
				keepEmpty: true,
				stats: [
					{ tally: w.knowsTrueNature, label: m.campaign_tsk_wat_knows() },
					{ tally: w.alikiOnYourSide, label: m.campaign_tsk_wat_aliki() },
					{ tally: w.notSeenAliki, label: m.campaign_tsk_wat_not_seen() },
					{ tally: w.cellHollowed, label: m.campaign_tsk_wat_hollowed() }
				]
			}
		],
		sections: [d.whistle, d.offMission, d.enteredWaT, d.quinnVanished, d.refusedWhistle].some(
			(t) => t.total
		)
			? [
					{
						heading: m.campaign_tsk_dag_heading(),
						rows: [
							{
								keepEmpty: true,
								stats: [
									{ tally: d.whistle, label: m.campaign_tsk_dag_whistle() },
									{ tally: d.offMission, label: m.campaign_tsk_dag_offmission() },
									{ tally: d.enteredWaT, label: m.campaign_tsk_dag_entered() }
								]
							},
							[
								{ tally: d.quinnVanished, label: m.campaign_tsk_dag_quinn_vanished() },
								{ tally: d.refusedWhistle, label: m.campaign_tsk_dag_refused() }
							]
						]
					}
				]
			: []
	})
};
