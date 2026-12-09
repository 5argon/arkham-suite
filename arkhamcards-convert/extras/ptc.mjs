/**
 * The Path to Carcosa Extra choices ArkhamCards records somewhere other than a choose-one step.
 * See lib/extras.mjs for the context each function receives.
 */

/** The version each win reaches: only Act 2 (v. I) leads to Resolution 1, and so on. */
const WIN_VERSION = { R1: 'I', R2: 'II', R3: 'III' };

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
	}
};
