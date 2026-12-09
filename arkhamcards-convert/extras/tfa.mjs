/**
 * The Forgotten Age Extra choices ArkhamCards records somewhere other than a choose-one step.
 * See lib/extras.mjs for the context each function receives.
 */
import { answer } from '../lib/weakness-draws.mjs';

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

/** The base box asks only whether each act deck was completed or still in play; a deck still in
 *  play leaves its stage unknown. Return To asks the stage, matched by its choice ids. */
const actDeck =
	(deck) =>
	({ steps, inputs, pickedChoiceId }) => {
		const step = steps.get(`check_act_${deck}`);
		const input = answer(inputs, `check_act_${deck}`);
		return step && input && pickedChoiceId(step, input) === 'completed' ? 'completed' : undefined;
	};

/**
 * Those Held Captive (the interlude after The City of Archives): a revealed [cultist], [tablet],
 * [elder_thing] or [auto_fail] means using the Body of a Yithian for the remainder of the campaign.
 */
export function yithianBodies({ allInputs }) {
	const reveal = allInputs
		.filter((i) => i.scenario === 'tfa_interlude4')
		.filter((i) => i.step === 'reveal_one_token' || i.step === 'reveal_two_tokens')
		.at(-1);
	const bodies = Object.entries(reveal?.payload?.choices ?? {})
		.filter(([, picked]) => picked.includes('bad_stuff'))
		.map(([investigator]) => investigator);
	return bodies.length ? bodies.join(',') : undefined;
}

export const choices = {
	'threads_of_fate.act_ab': actDeck('ab'),
	'threads_of_fate.act_cd': actDeck('cd'),
	'threads_of_fate.act_ef': actDeck('ef'),
	'the_doom_of_eztli.retries': replays,
	'heart_of_the_elders_part_1.retries': replays,
	/** Bought in the prologue, before the first scenario. */
	'the_untamed_wilds.supplies_bought_start': ({ allInputs }) =>
		purchases(allInputs.filter((i) => i.scenario === 'tfa_prologue'), 'supplies'),
	'threads_of_fate.supplies_bought': ({ inputs }) => purchases(inputs, 'buy_supplies'),
	'the_city_of_archives.yithian_aftermath': yithianBodies
};
