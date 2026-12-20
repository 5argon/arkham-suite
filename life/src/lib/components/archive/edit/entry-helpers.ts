/** Small pieces the log-section recorders and the Extra fields share. */
import {
	sectionEntries,
	type CampaignLog,
	type ResolvedLogEntry
} from '@5argon/arkham-campaign-data';

import { makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';

/** The "nothing chosen" option of a dropdown or radio group. */
export const BLANK_OPTION = { value: '', label: '—' };

/** The entries of a section that its sheet shows. */
export function visibleEntries(log: CampaignLog, sectionId: string): ResolvedLogEntry[] {
	return sectionEntries(log, sectionId).filter((e) => !e.def.hidden);
}

/** `entries` with `key` recorded in `sectionId`, or without it when it already was. */
export function toggleEntry(entries: LocalLog[], sectionId: string, key: string): LocalLog[] {
	return entries.some((e) => e.key === key)
		? entries.filter((e) => e.key !== key)
		: [...entries, makeEntry(sectionId, key)];
}
