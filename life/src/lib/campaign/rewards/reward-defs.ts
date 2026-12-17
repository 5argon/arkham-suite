/**
 * Campaign reward cards (rule 1.129 "Reward"): an outcome earns one, and it then joins that
 * player's collection for good. Each card and the rule that earns it.
 */
import type { Play } from '../records/play';
import { TTN_ENDING_NOTES } from '../standalones/ttn';

export interface RewardDef {
	/** The reward card. */
	code: string;
	/** The campaign-data catalogue whose scenario grants it: a campaign, or `side` for a Scenario Pack. */
	catalogue: string;
	scenario: string;
	earned: (p: Play) => boolean;
}

const QUEEN_OF_ASH_REWARDED = [
	'defeated_elokoss_and_the_brethren_of_ash',
	'stopped_elokoss_glorious_rebirth',
	'flooded_the_ritual'
];
/** The endings read before Resolution 5: every one but the unsolved case. */
const TTN_ENDINGS: string[] = [
	TTN_ENDING_NOTES.savedLina,
	TTN_ENDING_NOTES.stoppedEugene,
	TTN_ENDING_NOTES.stoppedAlbrecht,
	TTN_ENDING_NOTES.stillAtLarge
];

/** The catalogue of the Scenario Packs, whose rewards are earned in standalones and side stories. */
export const STANDALONE_CATALOGUE = 'side';

export const COLLECTOR_CODE = '12181';
export const CHOSEN_OF_ZBURAMOARTE_CODE = '13093a';
export const AZIZA_STEER_REWARD_CODE = '73059';
/** The Blood Blight, Children of Blood's story weakness. */
const BLOOD_BLIGHT_CODE = '13118';

/** In release order. */
export const REWARDS: readonly RewardDef[] = [
	{
		// Queen of Ash: Resolutions 1–3 each earn it.
		code: COLLECTOR_CODE,
		catalogue: 'boa',
		scenario: 'queen_of_ash',
		earned: (p) => QUEEN_OF_ASH_REWARDED.some((note) => p.has(note))
	},
	{
		// Blood Money: an investigator has The Blood Blight in their deck at the end. The Extra answer
		// says so, or R1 or R2 with The Blood Blight in an Earned Story Assets/Weaknesses box. The
		// same earns "And All I Got Were These Bloody Fangs", so a ticked achievement counts too.
		code: CHOSEN_OF_ZBURAMOARTE_CODE,
		catalogue: 'cob',
		scenario: 'blood_money',
		earned: (p) =>
			p.choice('blood_money', 'check_chosen_of_zburamoarte') === 'yes' ||
			(/^R[12]$/.test(p.resolution('blood_money') ?? '') &&
				!!p.rec.recorded.storyCards?.has(BLOOD_BLIGHT_CODE)) ||
			p.rec.manual.has('and_all_i_got')
	},
	{
		// Traces to Nowhere: Resolution 5, read after each of Resolutions 1–4, asks whether Aziza Steer
		// was under an investigator's control.
		code: AZIZA_STEER_REWARD_CODE,
		catalogue: STANDALONE_CATALOGUE,
		scenario: 'traces_to_nowhere',
		earned: (p) =>
			p.choice('traces_to_nowhere', 'ask_control_aziza') === 'yes' &&
			(TTN_ENDINGS.some((note) => p.has(note)) ||
				/^R[1-4]$/.test(p.resolution('traces_to_nowhere') ?? ''))
	}
];

export function rewardFor(catalogue: string, scenario: string): RewardDef | null {
	return REWARDS.find((r) => r.catalogue === catalogue && r.scenario === scenario) ?? null;
}
