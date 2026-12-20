/** The campaign log sheets a campaign has, loaded only when one is opened. */
import type { CampaignLog } from '@5argon/arkham-campaign-data';
import { baseFamilyOf } from '$lib/campaign/records/campaign-family';
import type { LogSheet } from './types';

const files = import.meta.glob<LogSheet>('./sheets/*.json', { import: 'default' });

/** Sheet name → its file's loader. */
const bySheet = new Map(
	Object.entries(files).map(([path, load]) => [path.replace(/^.*\/(.*)\.json$/, '$1'), load])
);

/** The sheet names of a campaign family, page order. */
function sheetNames(family: string): string[] {
	return [...bySheet.keys()]
		.filter((s) => s.replace(/-\d+$/, '') === family)
		.sort((a, b) => Number(a.split('-').pop()) - Number(b.split('-').pop()));
}

/** Whether the campaign (or its base, for a Return To) has an official log sheet. */
export function hasLogSheet(log: CampaignLog | undefined): boolean {
	return !!log && sheetNames(baseFamilyOf(log)).length > 0;
}

/** The campaign's log pages, in order. */
export async function loadLogSheets(log: CampaignLog): Promise<LogSheet[]> {
	return Promise.all(sheetNames(baseFamilyOf(log)).map((s) => bySheet.get(s)!()));
}

/** Small pictures of the campaign's blank log pages, in order. */
export function logSheetThumbs(log: CampaignLog | undefined): string[] {
	return log ? sheetNames(baseFamilyOf(log)).map((s) => `/image/campaign-log/thumb/${s}.webp`) : [];
}

/** The rasterized page a sheet draws over. */
export function sheetImage(sheet: LogSheet): string {
	return `/image/campaign-log/${sheet.sheet}.webp`;
}
