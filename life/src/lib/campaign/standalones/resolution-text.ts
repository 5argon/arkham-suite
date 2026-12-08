/** What a standalone resolution wrote in the Campaign Log, read from campaign-data, never written by
 *  us: the Campaign Notes it always records. A resolution that records none is named by itself. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { logText } from '../records/campaign-log-source';
import { resolutionLabel } from '../utils/resolutions';
import { STANDALONE_RULES } from './rules-registry';
import { standaloneKey } from './define';
import type { EndingRule } from './rules';

const CAMPAIGN_NOTES = 'campaign_notes.';

/** The Campaign Notes a resolution always records; notes it records only sometimes are left out. A
 *  side story's ending rule names the notes its resolutions record where the catalogue doesn't. */
export function resolutionNotes(catalogue: string, scenario: string, resolution: string): string[] {
	const rule = STANDALONE_RULES[standaloneKey(catalogue, scenario)]?.endings?.find(
		(e) => e.resolutions.includes(resolution) && e.notes?.length
	);
	if (rule?.notes) return rule.notes.map((n) => logText(catalogue, n));
	const meta = getCampaignLog(catalogue)?.db.scenarioMeta?.find((m) => m.id === scenario);
	return (meta?.resolutionNotes?.[resolution]?.always ?? [])
		.filter((k) => k.startsWith(CAMPAIGN_NOTES))
		.map((k) => logText(catalogue, k));
}

/** A resolution as the log has it: its notes, or its own name when it records none. */
export function resolutionText(catalogue: string, scenario: string, resolution: string): string {
	return resolutionNotes(catalogue, scenario, resolution).join(' ') || resolutionLabel(resolution);
}

/** A side story's ending, worded by the log: its own notes, else its first resolution's. */
export function endingText(catalogue: string, scenario: string, ending: EndingRule): string {
	if (ending.notes?.length) return ending.notes.map((n) => logText(catalogue, n)).join(' ');
	return resolutionText(catalogue, scenario, ending.resolutions[0]);
}
