import { getProfileContext } from './profile-context';

/** Whether the profile shows our reading of results, by its settings: Succeed and Failed for a
 *  scenario's resolutions, and which ending of a campaign is a win, a loss or special. Both are
 *  campaign-data's judgement, so a player who disagrees can turn them off. Read it while the
 *  component initializes; outside a profile both show. */
export function profileOutcomes() {
	const ctx = getProfileContext();
	return {
		get scenario(): boolean {
			return ctx?.payload?.settings.showScenarioOutcomes ?? true;
		},
		get campaign(): boolean {
			return ctx?.payload?.settings.showCampaignOutcomes ?? true;
		}
	};
}
