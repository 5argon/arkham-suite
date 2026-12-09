/**
 * Return to The Forgotten Age Extra choices ArkhamCards records somewhere other than a choose-one step.
 * See lib/extras.mjs for the context each function receives.
 */
import { answer } from '../lib/weakness-draws.mjs';
import { yithianBodies } from './tfa.mjs';

/** ArkhamCards' supply purchase (investigator → supply → count) as life's `supplies` answer. */
function purchases(inputs, step) {
	const bought = answer(inputs, step)?.payload?.supplies ?? {};
	const parts = Object.entries(bought).flatMap(([investigator, items]) =>
		Object.entries(items)
			.filter(([, count]) => count > 0)
			.map(([item, count]) => `${investigator}.${item}=${count}`)
	);
	return parts.length ? parts.join(',') : undefined;
}

/** Times ArkhamCards replayed the scenario (`<id>#1`, `#2`…): its completed plays but the first. */
function replays({ acId, replay }) {
	const base = acId.replace(/#\d+$/, '');
	const plays = replay.scenarios.filter(
		(s) => s.type === 'completed' && s.id.replace(/#\d+$/, '') === base
	).length;
	return plays ? String(plays - 1) : undefined;
}

export const choices = {
	'return_to_the_city_of_archives.yithian_aftermath': yithianBodies,
	'return_to_the_doom_of_eztli.retries': replays,
	'return_to_heart_of_the_elders_part_1.retries': replays,
	/** Bought in the prologue, before the first scenario. */
	'return_to_the_untamed_wilds.supplies_bought_start': ({ allInputs }) =>
		purchases(allInputs.filter((i) => i.scenario === 'tfa_prologue'), 'supplies'),
	'return_to_threads_of_fate.supplies_bought': ({ inputs }) => purchases(inputs, 'buy_supplies')
};
