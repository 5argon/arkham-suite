/** The Dream-Quest (The Dream-Eaters A): the Evidence of Kadath scoreboard and each scenario's
 *  logged decisions. The threads shared with The Web of Dreams ride on `shared`. */
import { tallyNotes, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import type { Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import { buildTdeShared, TDEA_FAMILY, type CampaignTdeShared } from './tde-shared';

const EVIDENCE = 'evidence_of_kadath';
const FINALE = 'where_gods_dwell';

/** The Search for Kadath's Dreamlands region; a play records one. */
const ROUTE = {
	oriab: 'hidden.oriab',
	minar: 'hidden.minar',
	forbidden_lands: 'hidden.forbidden_lands',
	timeless_realm: 'hidden.timeless_realm'
};

export interface CampaignTdea extends CampaignBlobBase {
	shared: CampaignTdeShared;
	/** Each Evidence of Kadath at Where the Gods Dwell removes one clue from the Onyx Gates: the 3
	 *  plays per difficulty that brought the most there. */
	mostEvidence: RankedPlays;
	/** The other notes Beyond the Gates of Sleep records each follow from its resolution. */
	beyondGates: { strayedFromPath: Tally };
	searchForKadath: {
		/** Dreamlands region id → plays that reached it. */
		route: Record<string, Tally>;
		forcedIntoTemple: Tally;
		brokeLawOfUlthar: Tally;
	};
	whereTheGodsDwell: {
		/** One ending per play, best first: banishing Nyarlathotep or escaping him is followed by the
		 *  dreamers waking, staying in the Dreamlands or going beneath the monastery. */
		endings: FinaleEnding[];
		/** Recorded at Interlude II: The Oneironauts. */
		knowAnotherPath: Tally;
	};
}

/** The Evidence a play brought to Where the Gods Dwell; null before it got there. */
const evidenceAtFinale = (p: Play) =>
	p.resolution(FINALE) === undefined ? null : (p.count(EVIDENCE) ?? 0);

export const buildTdea = defineCampaignBuilder<CampaignTdea>(TDEA_FAMILY, (plays, log) => {
	return {
		shared: buildTdeShared(plays, TDEA_FAMILY),
		mostEvidence: rankPlays(plays, evidenceAtFinale, { order: 'most' }),
		beyondGates: tallyNotes(plays, { strayedFromPath: 'strayed_from_the_path' }),
		searchForKadath: {
			route: tallyNotes(plays, ROUTE),
			...tallyNotes(plays, {
				forcedIntoTemple: 'forced_way_into_temple',
				brokeLawOfUlthar: 'broken_the_law_of_ulthar'
			})
		},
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
			...tallyNotes(plays, { knowAnotherPath: 'dreamers_know_of_another_path' })
		}
	};
});
