/**
 * The Dunwich Legacy Extra choices ArkhamCards records somewhere other than a choose-one step.
 * See lib/extras.mjs for the context each function receives.
 */
import { weaknessChoices } from '../lib/weakness-draws.mjs';

export const choices = {
	/** Undimensioned and Unseen's setup: each investigator draws a random Madness, Injury or Pact weakness. */
	...weaknessChoices('undimensioned_and_unseen', 'add_weakness')
};
