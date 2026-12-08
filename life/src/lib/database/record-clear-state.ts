import { getCampaignLog, outcomeSignals } from '@5argon/arkham-campaign-data';

import {
	endingClearState,
	playEnding,
	type ClearState,
	type PlayEnding
} from '$lib/campaign/outcomes/clear-status';
import {
	scenarioChoicesFromLogs,
	scenarioResolutionsFromLogs,
	toRecordedState
} from '$lib/campaign/records/recorded-state';
import { logResolutionsOf, namedByLog } from '$lib/campaign/records/log-resolutions';

import type { CampaignRecord } from './document';

export interface RecordClearState {
	/** null = no outcome recorded (in progress, abandoned, or no campaign log). */
	state: ClearState | null;
	/** The ending it counts under; null with no outcome recorded. */
	ending: PlayEnding | null;
	/** Cleared with a `bestWin` ending. */
	reachedBestWin: boolean;
}

/** How a record's play ended, from its logs and the Extra inputs some endings hinge on (a resolution
 *  the Extra tab lacks comes from the log). */
export function recordClearState(record: CampaignRecord): RecordClearState {
	const log = getCampaignLog(record.campaignCode);
	if (!log) return { state: null, ending: null, reachedBestWin: false };
	const recorded = toRecordedState(log, record.logs, { difficulty: record.difficulty });
	const ending = playEnding(log, recorded, {
		scenarioChoices: scenarioChoicesFromLogs(record.logs),
		// The Extra tab's resolution, else the one the log names.
		scenarioResolutions: {
			...namedByLog(logResolutionsOf(log, recorded.recordedLogs)),
			...scenarioResolutionsFromLogs(record.logs)
		}
	});
	const state = endingClearState(ending);
	const reachedBestWin =
		state === 'cleared' &&
		outcomeSignals(log).bestWin.some((k) => recorded.recordedLogs?.has(k) === true);
	return { state, ending, reachedBestWin };
}
