import { tallyDetail } from '$lib/campaign/utils/difficulty';
import type { Tally } from '$lib/campaign/utils/tally';
import { TIC_MEMORIES, type CampaignTic } from '$lib/campaign/campaigns/tic';
import type { LitTile, StatGroup } from '$lib/components/profile/_primitives';
import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
import * as m from '$lib/paraglide/messages.js';

/** A tile lit by a tally; its hover is `some(times)` with the per-difficulty split, or `zero()`. */
export function tallyTile(
	tile: Pick<LitTile, 'id' | 'code' | 'label'>,
	t: Tally | undefined,
	zero: () => string,
	some: (times: string) => string
): LitTile {
	return { ...tile, count: t?.total ?? 0, detail: tallyDetail(t, zero, some) };
}

/** A scenario's "every memory recovered" figure, for the scenarios whose keys unlock more than one;
 *  kept at zero once the scenario was played, since none of its plays got there. */
export function allMemoriesGroup(
	tic: CampaignTic | null | undefined,
	ctx: Pick<WidgetContext, 'scenario' | 'scenarios'>
): StatGroup {
	const scenario = ctx.scenario ?? '';
	const count = TIC_MEMORIES.filter((m) => m.scenario === scenario).length;
	const played = ctx.scenarios?.scenarios.find((s) => s.scenario === scenario)?.plays.total;
	return {
		keepEmpty: !!played,
		stats: [
			{
				tally: tic?.allScenarioMemories[scenario],
				label:
					count === 2
						? m.campaign_tic_mem_both_in_scenario()
						: m.campaign_tic_mem_all_in_scenario({ count })
			}
		]
	};
}
