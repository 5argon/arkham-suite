/** The profile's one campaign log sheet viewer: any widget that names a campaign the profile compiled a
 *  sheet for can open it. The profile layout renders its modal. */
import type { LogSheet, SlotValue } from '$lib/campaign/log-sheet/types';
import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
import { openLogSheets } from '$lib/components/campaign/log-sheet/open-sheets';
import { playTitle } from '$lib/database/record-names';
import * as m from '$lib/paraglide/messages.js';

export class LogSheetViewer {
	/** The play whose sheet is open. */
	viewing = $state.raw<{ title: string; values: Map<string, SlotValue> } | null>(null);
	/** Its pages, once loaded. */
	sheets = $state.raw<LogSheet[] | null>(null);
	#compiled: () => Record<string, Record<string, SlotValue>>;

	/** `compiled` is the profile's `logSheets`, by campaign id. */
	constructor(compiled: () => Record<string, Record<string, SlotValue>>) {
		this.#compiled = compiled;
	}

	/** Whether the profile has a sheet of this campaign. */
	has = (campaignId: string | null | undefined): boolean =>
		!!campaignId && !!this.#compiled()[campaignId];

	open = async (campaignId: string, campaignCode: string, title: string | null): Promise<void> => {
		const log = loadCampaignLog(campaignCode);
		const values = this.#compiled()[campaignId];
		if (!log || !values) return;
		this.sheets = null;
		this.viewing = {
			title: m.shared_physical_log_title({ campaign: playTitle(title, campaignCode) }),
			values: new Map(Object.entries(values))
		};
		this.sheets = await openLogSheets(log);
	};

	close = (): void => {
		this.viewing = null;
	};
}
