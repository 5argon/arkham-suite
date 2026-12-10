/** Children of Blood: the hunt for Zburamoarte, the Blood Money party and the campaign's endings, the epilogue and the blood tokens left in the bag. */
import type { Tally } from '../utils/tally';
import { COB_FAILED_BUT_WON_KEY } from '../outcomes/clear-status';
import { tallyNotes, tallyPlays, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import { rewardFor } from '../rewards/reward-defs';
import { tallyReward } from '../rewards/rewards';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';

export const COB_ZBURAMOARTE_CODE = '13059';
export const COB_PRISCILLA_CODE = '13083';

const BLOOD_TOKEN = 'blood';
const CHOSEN = rewardFor('cob', 'blood_money')!;
/** Read when Priscilla Thomas has 4 or more horror and walks away from the deal. */
const PRISCILLA_WALKED_AWAY = 'hidden.priscilla_done';

/** Blood Money's endings. Resolution 2 records the same note as a loss and still wins, which only
 *  an R2 entered on the Extra tab tells apart. */
const FINALE_ENDINGS = [
	{ id: 'stopped', ending: 'stopped_the_children_of_blood', resolutions: ['R1'] },
	{ id: 'failedButWon', ending: COB_FAILED_BUT_WON_KEY, resolutions: ['R2'], nonLog: true },
	{ id: 'failed', ending: 'failed_to_stop_the_children_of_blood', resolutions: ['no_resolution'] }
];

export interface CampaignCob extends CampaignBlobBase {
	newHorizons: {
		completedSearch: Tally;
		didNotComplete: Tally;
		defeatedZburamoarte: Tally;
		leftZburamoarteAlive: Tally;
		/** Resolution 4: overwhelmed and dragged into the caves. */
		leftToTheCultsMercy: Tally;
	};
	/** How Blood Money ended the campaign. */
	endings: FinaleEnding[];
	bloodMoney: {
		/** Priscilla Thomas walked away from her deal with Wilkes. */
		priscillaWalkedAway: Tally;
		/** An investigator had The Blood Blight: the Chosen of Zburamoarte campaign reward card. */
		chosenOfZburamoarte: Tally;
	};
	/** The epilogue read after Blood Money. */
	epilogue: {
		/** Stopped the Children of Blood and defeated Zburamoarte. */
		arkhamRecovers: Tally;
		/** Stopped the Children of Blood with Zburamoarte left alive. */
		rumorsReturn: Tally;
		/** Arkham recovered with Julia Stern spared: she is seen again on Water Street. */
		juliaSeenAgain: Tally;
	};
	/** The 3 plays per difficulty that finished with the fewest [blood] tokens in the chaos bag
	 *  (plays that recorded their final bag). */
	fewestBlood: RankedPlays;
	/** The same, with the most. */
	mostBlood: RankedPlays;
}

const finished = (p: Play) =>
	p.has('stopped_the_children_of_blood') || p.has('failed_to_stop_the_children_of_blood');

function finalBlood(p: Play): number | null {
	const bag = p.rec.recorded.finalChaosBag;
	if (!finished(p) || !bag || !Object.keys(bag).length) return null;
	return bag[BLOOD_TOKEN] ?? 0;
}

export const buildCob = defineCampaignBuilder<CampaignCob>('cob', (plays, log) => {
	const recovers = (p: Play) =>
		p.has('stopped_the_children_of_blood') && p.has('defeated_zburamoarte');
	return {
		newHorizons: tallyNotes(plays, {
			completedSearch: 'completed_their_search',
			didNotComplete: 'did_not_complete_their_search',
			defeatedZburamoarte: 'defeated_zburamoarte',
			leftZburamoarteAlive: 'left_zburamoarte_alive',
			leftToTheCultsMercy: 'left_to_the_cults_mercy'
		}),
		endings: tallyFinaleEndings(plays, log, FINALE_ENDINGS),
		bloodMoney: {
			priscillaWalkedAway: tallyPlays(plays, (p) => p.has(PRISCILLA_WALKED_AWAY)),
			chosenOfZburamoarte: tallyReward(CHOSEN, plays)
		},
		epilogue: {
			arkhamRecovers: tallyPlays(plays, recovers),
			rumorsReturn: tallyPlays(
				plays,
				(p) => p.has('stopped_the_children_of_blood') && !p.has('defeated_zburamoarte')
			),
			juliaSeenAgain: tallyPlays(plays, (p) => recovers(p) && p.has('spared_julia_stern'))
		},
		fewestBlood: rankPlays(plays, finalBlood, { order: 'fewest' }),
		mostBlood: rankPlays(plays, finalBlood, { order: 'most' })
	};
});
