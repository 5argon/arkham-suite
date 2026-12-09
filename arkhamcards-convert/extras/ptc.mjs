/**
 * The Path to Carcosa Extra choices ArkhamCards records somewhere other than a choose-one step, or
 * with its own choice ids. Stranger defeats and The Unspeakable Oath's insane investigators are
 * never asked there.
 * See lib/extras.mjs for the context each function receives.
 */

import { answer, weaknessChoices } from '../lib/weakness-draws.mjs';

/** The version each win reaches: only Act 2 (v. I) leads to Resolution 1, and so on. */
const WIN_VERSION = { R1: 'I', R2: 'II', R3: 'III' };

/** Each VIP's enemy side (what ArkhamCards records) → the guest asset life's pickers list. */
const VIP_ASSET = {
	'03065b': '03076a',
	'03066b': '03077',
	'03067b': '03078',
	'03068b': '03079',
	'03069b': '03080'
};

/** "Slain here": the scenario's own yes / no on its VIP being in the victory display. */
const slainHere =
	(step) =>
	({ inputs }) =>
		answer(inputs, step)?.payload?.decision === true ? 'slain' : undefined;

/** A choose-one answer's option, by its place in `options`. */
const picked = (inputs, step, options) => options[answer(inputs, step)?.payload?.choice];

export const choices = {
	/**
	 * ArkhamCards only prints which Act 2 to use, and asks nothing on a tie, so the version is
	 * worked out the way its guide does: a win names it, else 5 or less Doubt and Conviction in all
	 * is v. I, more Doubt v. II, more Conviction v. III. A tie at 6 or more stays unanswered.
	 */
	'dim_carcosa.hastur_version': ({ acId, replay }) => {
		const won = WIN_VERSION[replay.log.scenarioData?.[acId]?.resolution];
		if (won) return won;
		const counts = replay.log.countSections ?? {};
		const doubt = counts.doubt?.count ?? 0;
		const conviction = counts.conviction?.count ?? 0;
		if (doubt + conviction <= 5) return 'I';
		return doubt > conviction ? 'II' : conviction > doubt ? 'III' : undefined;
	},

	'echoes_of_the_past.slew_vip': slainHere('prompt_sebastien_moreau'),
	'the_unspeakable_oath.slew_vip': slainHere('prompt_constance_dumaine'),
	'a_phantom_of_truth.slew_vip': slainHere('prompt_jordan_perry'),
	'the_pallid_mask.slew_vip': slainHere('prompt_ishimaru_haruko'),
	'black_stars_rise.slew_vip': slainHere('prompt_ashleigh_clarke'),

	/** The VIPs in the victory display at the dinner party (the reprint asks the same with new words). */
	'the_last_king.slain_vips': ({ inputs }) => {
		const answered = answer(inputs, 'vips_slain_reprint') ?? answer(inputs, 'vips_slain');
		const codes = Object.keys(answered?.payload?.choices ?? {})
			.map((enemy) => VIP_ASSET[enemy])
			.filter(Boolean);
		return codes.length ? codes.join(',') : undefined;
	},

	/** The vision: "How could any of this be beautiful…" marks Conviction, "What exactly…" Doubt. */
	'a_phantom_of_truth.doubt_conviction': ({ inputs }) =>
		picked(inputs, 'dream_10_choice', ['conviction', 'doubt']),

	/** Asked in Interlude II (Lost Soul), recorded on The Unspeakable Oath. */
	'the_unspeakable_oath.daniel_fate': ({ allInputs }) =>
		picked(allInputs, 'daniel_choice', ['survived', 'possessed', 'neither']),

	...weaknessChoices('the_pallid_mask', 'read_act_2_choice'),
	...weaknessChoices('black_stars_rise', 'add_weakness')
};
