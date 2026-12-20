/**
 * An Ending only campaign: one remembered only by how it ended. Picking the ending writes just the
 * log entries that ending is read from, so every clear, ending and win/loss count takes it as it
 * would a full log.
 */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignLogEntry } from '$lib/database/document';
import {
	RESERVED,
	scenarioChoicesFromLogs,
	scenarioResolutionsFromLogs,
	toRecordedState
} from '../records/recorded-state';
import {
	COB_FAILED_BUT_WON_KEY,
	COB_FAILED_TO_STOP,
	DWL_WIN_LOST_FOREVER_KEY,
	endingKinds,
	endingText,
	playEnding,
	syntheticEndingText,
	type EndingKind
} from './clear-status';

export interface EndingOption {
	key: string;
	kind: EndingKind;
	text: string;
}

/** The endings a campaign can be picked as, best first and losses last. */
export function endingOptions(log: CampaignLog): EndingOption[] {
	const order: EndingKind[] = ['best', 'win', 'special', 'loss'];
	return [...endingKinds(log)]
		.map(([key, kind]) => ({ key, kind, text: syntheticEndingText(key) ?? endingText(log, key) }))
		.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

/** A recorded log entry, in its section. */
function entry(log: CampaignLog, key: string): CampaignLogEntry {
	const def = log.db.entries.find((d) => `${d.section}.${d.id}` === key);
	return { key, section: def?.section ?? key.slice(0, key.indexOf('.')), args: [] };
}

/** The log entries an ending is read from. Two endings hang on an Extra answer as well: Dunwich won
 *  in the final act but lost forever, and Children of Blood failed to stop them yet won. */
export function endingEntries(log: CampaignLog, key: string): CampaignLogEntry[] {
	if (key === DWL_WIN_LOST_FOREVER_KEY)
		return [
			{
				key: 'lost_in_time_and_space.final_act',
				section: RESERVED.scenarioChoice,
				args: [{ type: 'string', value: 'act_4' }]
			}
		];
	if (key === COB_FAILED_BUT_WON_KEY)
		return [
			entry(log, COB_FAILED_TO_STOP),
			{
				key: 'blood_money',
				section: RESERVED.scenarioResolution,
				args: [{ type: 'string', value: 'R2' }]
			}
		];
	return [entry(log, key)];
}

/** The ending the entries are read as, as the profile reads them; null while none. */
export function endingOfEntries(
	log: CampaignLog,
	logs: readonly CampaignLogEntry[]
): string | null {
	return (
		playEnding(log, toRecordedState(log, logs), {
			scenarioChoices: scenarioChoicesFromLogs(logs),
			scenarioResolutions: scenarioResolutionsFromLogs(logs)
		})?.key ?? null
	);
}
