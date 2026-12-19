import { getProfileContext } from './profile-context';

/** Which results the profile shows, by its settings: Succeed and Failed for a scenario's resolutions,
 *  the resolutions themselves, which ending of a campaign is a win, a loss or special, and which wins
 *  are its best. Succeed and Failed and the best wins are campaign-data's judgement, the endings the
 *  campaign guide's. Read it while the component initializes; outside a profile all show. */
export function profileOutcomes() {
	const ctx = getProfileContext();
	return {
		get scenario(): boolean {
			return ctx?.payload?.settings.showScenarioOutcomes ?? true;
		},
		/** A scenario's resolution coverage: every resolution it has, lit when reached. */
		get resolutions(): boolean {
			return ctx?.payload?.settings.showScenarioResolutions ?? true;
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
