/** How each tracked campaign play ended, by campaign id, for joins outside the logs segment. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import type { PlayOutcome } from '$lib/profile/profile-types';
import { baseFamilyOf, familyOf } from '../records/campaign-family';
import type { CampaignRecord } from '../records/campaign-record';
import { difficultyOf } from '../records/play';
import { playClearState } from './clear-status';

export function buildPlayOutcomes(
	records: CampaignRecord[],
	mergeReturnTo: boolean
): Record<string, PlayOutcome> {
	const out: Record<string, PlayOutcome> = {};
	for (const rec of records) {
		const log = getCampaignLog(rec.campaignCode);
		if (!log || !rec.campaignId) continue;
		out[rec.campaignId] = {
			outcome: playClearState(log, rec.recorded, rec),
			difficulty: difficultyOf(rec),
			family: mergeReturnTo ? baseFamilyOf(log) : familyOf(log)
		};
	}
	return out;
}
