import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { itemLabel } from '$lib/campaign/records/campaign-log-source';
import * as m from '$lib/paraglide/messages.js';

const log = getCampaignLog('fhv');

export function fhvAreaName(id: string): string {
	return log ? itemLabel(log, id) : id;
}

/** An Extra choice option as the editor words it, by `"<scenario>.<choice>"`. */
export function fhvOptionLabel(choice: string, value: string): string {
	return log?.en.scenarioChoices?.[choice]?.options?.[value] ?? value;
}

/** A Day/Night slot (`day_2_night`) as "Day 2" or "Night 2". */
export function fhvSlotName(slot: string): string {
	const [, day, time] = /^day_(\d)_(day|night)$/.exec(slot) ?? [];
	if (!day) return slot;
	return time === 'night' ? m.campaign_fhv_night({ day }) : m.campaign_fhv_day({ day });
}
