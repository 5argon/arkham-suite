/**
 * Random basic weaknesses ArkhamCards' "add weakness" effect drew, as life's paired Extra pickers:
 * `randomized_weakness` (the cards) and `randomized_weakness_investigator` (who drew each, in the
 * same order). The answer is `<step>_effects_weakness`, investigator → drawn codes (nested one
 * level deeper when the app drew them).
 */

/** The last answer to `step` among `inputs`. */
export const answer = (inputs, step) => inputs.filter((i) => i.step === step).at(-1);

/** Each draw of the effect step `step`, or null when none. */
export function weaknessDraws(inputs, step) {
	const drawn = Object.entries(answer(inputs, `${step}_effects_weakness`)?.payload?.choices ?? {}).flatMap(
		([investigator, picks]) => picks.flat().map((code) => ({ investigator, code }))
	);
	return drawn.length ? drawn : null;
}

/** The two Extra choices for the draws of effect step `step` in `scenario`. */
export function weaknessChoices(scenario, step) {
	return {
		[`${scenario}.randomized_weakness`]: ({ inputs }) =>
			weaknessDraws(inputs, step)
				?.map((d) => d.code)
				.join(','),
		[`${scenario}.randomized_weakness_investigator`]: ({ inputs }) =>
			weaknessDraws(inputs, step)
				?.map((d) => d.investigator)
				.join(',')
	};
}
