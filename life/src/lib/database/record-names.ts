/** Display names for the codes a record carries: its campaign, a campaign-data family, a scenario. */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import { Campaign } from '@5argon/arkham-kohaku';
import { u } from '@5argon/arkham-string';

import { deslugScenario } from '$lib/campaign/stats/extra-imports';

const CAMPAIGN_CODES: ReadonlySet<string> = new Set(Object.values(Campaign));

/** A kohaku campaign code's name. An empty code has none; an unknown code passes through. */
export function campaignName(code: string): string {
	if (!code) return '';
	return CAMPAIGN_CODES.has(code) ? u.campaignName(code as Campaign) : code;
}

/** A campaign-data family's name (`tskc` → "The Scarlet Keys"); an unknown family passes through. */
export function familyName(family: string): string {
	return getCampaignLog(family)?.db.name ?? family;
}

/** A scenario's campaign-data name, or its de-slugged id when it has none. */
export function scenarioTitle(log: CampaignLog | undefined, id: string): string {
	return log?.en.scenarioNames?.[id] ?? deslugScenario(id);
}
