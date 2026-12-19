import { getProfileContext } from './profile-context';

/** Which results the profile shows, by its settings: Succeed and Failed for a scenario's resolutions,
 *  which ending of a campaign is a win, a loss or special, and which wins are its best. The first and
 *  the last are campaign-data's judgement, the second the campaign guide's. Read it while the component
 *  initializes; outside a profile all show. */
export function profileOutcomes() {
	const ctx = getProfileContext();
	return {
		get scenario(): boolean {
			return ctx?.payload?.settings.showScenarioOutcomes ?? true;
		},
		get campaign(): boolean {
			return ctx?.payload?.settings.showCampaignOutcomes ?? true;
		},
		/** Off, a best ending shows as a win like any other. */
		get best(): boolean {
			return ctx?.payload?.settings.showBestEndings ?? true;
		}
	};
}
