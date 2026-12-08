/** Loading a campaign's log sheets to show them. */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import { SHEET_FONT } from '$lib/campaign/log-sheet/layout';
import { loadLogSheets } from '$lib/campaign/log-sheet/sheets';
import type { LogSheet } from '$lib/campaign/log-sheet/types';

/** The log's sheets, once the site font the writing is measured in has loaded. */
export async function openLogSheets(log: CampaignLog): Promise<LogSheet[]> {
	const [sheets] = await Promise.all([
		loadLogSheets(log),
		document.fonts.load(`16px ${SHEET_FONT}`)
	]);
	return sheets;
}
