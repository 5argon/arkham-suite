/** What a recorded campaign writes on its log sheet in the archive: its own record, the Compile
 *  Settings' photo choice, and the Epic Campaign Mode lines of the campaigns before. */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import { epicLogLines } from '$lib/campaign/epic/epic';
import { fillSheet } from '$lib/campaign/log-sheet/fill';
import type { SlotValue } from '$lib/campaign/log-sheet/types';
import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
import type { CampaignRecord, DatabaseDocument } from '$lib/database/document';

export function recordSheetValues(
	doc: DatabaseDocument | null | undefined,
	record: CampaignRecord,
	log: CampaignLog
): Map<string, SlotValue> {
	return fillSheet(record, log, record.logs, {
		killedAndInsanePhotos: resolveProfileSettings(doc?.profileSettings).killedAndInsanePhotos,
		epicLines: doc ? epicLogLines(doc, record).map((l) => l.text) : []
	});
}
