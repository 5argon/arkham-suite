/** The Web of Dreams (The Dream-Eaters B): the Steps of the Bridge track and each scenario's logged
 *  decisions. The threads shared with The Dream-Quest ride on `shared`. */
import { tallyNotes, tallyPlays, type Play } from '../records/play';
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
	TDEB_FAMILY,
	type CampaignTdeShared,
	type CountTrack
} from './tde-shared';

const STEPS = 'steps_of_the_bridge';

/** Weaver of the Cosmos places doom by the Steps of the Bridge: each band's lowest count, band
 *  index = doom placed. */
const STEPS_BAND_FLOORS = [0, 3, 6, 9, 12];

export interface StepsBand {
	doom: number;
	from: number;
	/** Null for the open top band. */
	to: number | null;
	plays: Tally;
}

export interface CampaignTdeb extends CampaignBlobBase {
	shared: CampaignTdeShared;
	/** Every doom band in order, with the plays that ended in it. */
	stepsOfTheBridge: CountTrack & { bands: StepsBand[] };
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
		spiderQueen: Tally;
	};
}

function stepsBands(plays: readonly Play[]): StepsBand[] {
	return STEPS_BAND_FLOORS.map((from, doom) => {
		const next = STEPS_BAND_FLOORS[doom + 1];
		const to = next === undefined ? null : next - 1;
		const inBand = (p: Play) => {
			const n = p.count(STEPS);
			return n !== undefined && n >= from && (to === null || n <= to);
		};
		return { doom, from, to, plays: tallyPlays(plays, inBand) };
	});
}

export const buildTdeb = defineCampaignBuilder<CampaignTdeb>(TDEB_FAMILY, (plays, log) => {
	const steps = countValues(plays, STEPS);
	return {
		shared: buildTdeShared(plays, TDEB_FAMILY),
		stepsOfTheBridge: { ...countTrack(steps), bands: stepsBands(plays) },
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
			...tallyNotes(plays, {
				trappedInRealm: 'trapped_in_atlach_nachas_realm',
				spiderQueen: 'hidden.spider_queen'
			})
		}
	};
});
