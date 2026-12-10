/**
 * The Feast of Hemlock Vale Extra choices ArkhamCards records somewhere other than a choose-one
 * step. See lib/extras.mjs for the context each function receives.
 */

/** The `day` count's slots in order: each Day and Night scenario advances it by one at its end. */
const SLOTS = ['day_1_day', 'day_1_night', 'day_2_day', 'day_2_night', 'day_3_day', 'day_3_night'];

/** The slot a scenario was played in: the hidden `day` count as the scenario before it left it
 *  (the campaign sets it to 1 at the start). */
function playedOn({ replay, index }) {
	const day = index > 0 ? (replay.scenarios[index - 1]?.hiddenCountsAfter?.day ?? 1) : 1;
	return SLOTS[day - 1];
}

/** Codex 1 to 8 are the villagers, Mother Rachel (10693) to Theo Peters (10700). The prologue
 *  spells some choice ids with a space (`codex 6`); others carry a suffix (`codex_8_test`). */
const VILLAGER_CODEX = /^codex[ _]([1-8])(?:_|$)/;

/** The villagers whose Codex entry the scenario's Codex steps read, as their story asset codes.
 *  The hidden `<scenario>_codex_<n>` notes can't say this: the app also writes them to take a
 *  villager who is not there that day off the Codex list. */
function codexRead({ replay, index }) {
	const codes = new Set();
	for (const id of replay.scenarios[index]?.picked?.codex ?? []) {
		const n = VILLAGER_CODEX.exec(id)?.[1];
		if (n) codes.add(String(10692 + Number(n)));
	}
	return codes.size ? [...codes].sort().join(',') : undefined;
}

const MET_IN = [
	'fhv_prologue',
	'written_in_rock',
	'hemlock_house',
	'the_silent_heath',
	'the_lost_sister',
	'the_thing_in_the_depths',
	'dawn_of_the_second_day',
	'the_longest_night',
	'dawn_of_the_final_day',
	'the_final_evening',
	'fate_of_the_vale'
];

export const choices = {
	'written_in_rock.played_on': playedOn,
	'hemlock_house.played_on': playedOn,
	'the_silent_heath.played_on': playedOn,
	'the_lost_sister.played_on': playedOn,
	'the_thing_in_the_depths.played_on': playedOn,
	...Object.fromEntries(MET_IN.map((s) => [`${s}.codex_read`, codexRead]))
};
