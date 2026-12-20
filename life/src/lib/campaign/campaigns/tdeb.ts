/** The Web of Dreams (The Dream-Eaters B): the Steps of the Bridge scoreboard and each scenario's
 *  logged decisions. The threads shared with The Dream-Quest ride on `shared`. */
import { tallyNotes, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import type { Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import { buildTdeShared, TDEB_FAMILY, type CampaignTdeShared } from './tde-shared';

const STEPS = 'steps_of_the_bridge';
const FINALE = 'weaver_of_the_cosmos';

/** The doom Weaver of the Cosmos places for a Steps of the Bridge count: 1 for every 3 Steps, at
 *  most 4. */
export function stepsDoom(steps: number): number {
	return Math.min(4, Math.floor(steps / 3));
}

export interface CampaignTdeb extends CampaignBlobBase {
	shared: CampaignTdeShared;
	/** The 3 plays per difficulty that reached Weaver of the Cosmos with the fewest Steps of the
	 *  Bridge (the fewer, the less doom it places). */
	fewestSteps: RankedPlays;
	wakingNightmare: {
		doctorJoined: Tally;
		doctorStayed: Tally;
		doctorFateUnknown: Tally;
		doctorAlive: Tally;
		doctorMissing: Tally;
	};
	pointOfNoReturn: { foundWayOut: Tally };
	weaver: {
		/** One ending per play: destroying the bridge is followed by returning to reality, staying in
		 *  the Dreamlands or never escaping; otherwise the bridge was completed. */
		endings: FinaleEnding[];
		trappedInRealm: Tally;
	};
}

/** The Steps a play brought to Weaver of the Cosmos; null before it got there. */
const stepsAtFinale = (p: Play) =>
	p.resolution(FINALE) === undefined ? null : (p.count(STEPS) ?? 0);

export const buildTdeb = defineCampaignBuilder<CampaignTdeb>(TDEB_FAMILY, (plays, log) => {
	return {
		shared: buildTdeShared(plays, TDEB_FAMILY),
		fewestSteps: rankPlays(plays, stepsAtFinale, { order: 'fewest' }),
		wakingNightmare: tallyNotes(plays, {
			doctorJoined: 'doctor_joined_investigation',
			doctorStayed: 'doctor_stayed_with_patients',
			doctorFateUnknown: 'doctors_fate_unknown',
			doctorAlive: 'doctor_is_alive',
			doctorMissing: 'doctor_is_missing'
		}),
		pointOfNoReturn: tallyNotes(plays, { foundWayOut: 'found_a_way_out_of_the_underworld' }),
		weaver: {
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'returned', resolutions: ['R1'], ending: 'returned_to_reality' },
				{ id: 'still', resolutions: ['R1'], ending: 'still_in_the_dreamlands' },
				{ id: 'never', resolutions: ['R1'], ending: 'never_escaped' },
				{ id: 'completed', resolutions: ['R2', 'no_resolution'], ending: 'bridge_was_completed' }
			]),
			...tallyNotes(plays, { trappedInRealm: 'trapped_in_atlach_nachas_realm' })
		}
	};
});
