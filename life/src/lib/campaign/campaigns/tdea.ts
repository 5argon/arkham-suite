/** The Dream-Quest (The Dream-Eaters A): the Evidence of Kadath track and each scenario's logged
 *  decisions. The threads shared with The Web of Dreams ride on `shared`. */
import { tallyNotes, tallyPlays } from '../records/play';
import type { Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import {
	buildTdeShared,
	countTrack,
	countValues,
	TDEA_FAMILY,
	type CampaignTdeShared,
	type CountTrack
} from './tde-shared';

const EVIDENCE = 'evidence_of_kadath';
/** Evidence of Kadath that uncovers every Sign of the Gods ("Losing My Religion"). */
export const TDEA_ALL_SIGNS = 10;

/** The Search for Kadath's Dreamlands region; a play records one. */
const ROUTE = {
	oriab: 'hidden.oriab',
	minar: 'hidden.minar',
	forbidden_lands: 'hidden.forbidden_lands',
	timeless_realm: 'hidden.timeless_realm'
};

export interface CampaignTdea extends CampaignBlobBase {
	shared: CampaignTdeShared;
	/** Each Evidence of Kadath at Where the Gods Dwell removes one clue from the Onyx Gates. */
	evidenceOfKadath: CountTrack & {
		/** Signs of the Gods lit by the best run. */
		bestSigns: number;
		allSigns: Tally;
	};
	beyondGates: {
		savedByRandolph: Tally;
		catsCollectedTribute: Tally;
		parleyedZoogs: Tally;
		strayedFromPath: Tally;
	};
	searchForKadath: {
		/** Region id → plays. */
		route: Record<string, Tally>;
		forcedIntoTemple: Tally;
		brokeLawOfUlthar: Tally;
		captures: {
			virgil: Tally;
			randolph: Tally;
			someoneEscaped: Tally;
			everyoneCaptured: Tally;
		};
	};
	darkSideOfMoon: {
		carried: Tally;
		travelled: Tally;
		randolphSurvivedVoyage: Tally;
		randolphDiedVoyage: Tally;
	};
	whereTheGodsDwell: {
		/** One ending per play, best first: banishing Nyarlathotep or escaping him is followed by the
		 *  dreamers waking, staying in the Dreamlands or going beneath the monastery. */
		endings: FinaleEnding[];
		grandDesign: Tally;
		knowAnotherPath: Tally;
	};
	/** Read at The Great Ones for a difficulty-scaled chaos token. */
	dreamersGrowWeaker: Tally;
}

export const buildTdea = defineCampaignBuilder<CampaignTdea>(TDEA_FAMILY, (plays, log) => {
	const evidence = countTrack(countValues(plays, EVIDENCE));
	return {
		shared: buildTdeShared(plays, TDEA_FAMILY),
		evidenceOfKadath: {
			...evidence,
			bestSigns: Math.min(evidence.max ?? 0, TDEA_ALL_SIGNS),
			allSigns: tallyPlays(plays, (p) => (p.count(EVIDENCE) ?? 0) >= TDEA_ALL_SIGNS)
		},
		beyondGates: tallyNotes(plays, {
			savedByRandolph: 'saved_by_randolph_carter',
			catsCollectedTribute: 'cats_collected_their_tribute',
			parleyedZoogs: 'parleyed_with_zoogs',
			strayedFromPath: 'strayed_from_the_path'
		}),
		searchForKadath: {
			route: tallyNotes(plays, ROUTE),
			...tallyNotes(plays, {
				forcedIntoTemple: 'forced_way_into_temple',
				brokeLawOfUlthar: 'broken_the_law_of_ulthar'
			}),
			captures: tallyNotes(plays, {
				virgil: 'virgil_was_captured',
				randolph: 'randolph_was_captured',
				someoneEscaped: 'hidden.someone_escaped',
				everyoneCaptured: 'hidden.everyone_captured'
			})
		},
		darkSideOfMoon: tallyNotes(plays, {
			carried: 'carried_to_the_cold_wastes',
			travelled: 'travelled_to_the_cold_wastes',
			randolphSurvivedVoyage: 'randolph_survived_the_voyage',
			randolphDiedVoyage: 'randolph_did_not_survive_the_voyage'
		}),
		whereTheGodsDwell: {
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'banished', resolutions: ['R2'], ending: 'dreamers_banished_nyarlathotep' },
				{ id: 'awoke', resolutions: ['R1', 'R2'], ending: 'dreamers_awoke' },
				{
					id: 'stayed',
					resolutions: ['R1', 'R2'],
					ending: 'dreamers_stayed_in_dreamlands_forever'
				},
				{
					id: 'monastery',
					resolutions: ['R1', 'R2'],
					ending: 'dreamers_traveled_beneath_the_monastery'
				},
				{
					id: 'invasion',
					resolutions: ['no_resolution_defeated'],
					ending: 'nyarlathoteps_invasion_has_begun'
				}
			]),
			...tallyNotes(plays, {
				grandDesign: 'hidden.grand_design',
				knowAnotherPath: 'dreamers_know_of_another_path'
			})
		},
		dreamersGrowWeaker: tallyPlays(plays, (p) => p.has('dreamers_grow_weaker'))
	};
});
