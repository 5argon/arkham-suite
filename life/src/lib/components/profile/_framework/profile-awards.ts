import { coverageAward, type UsageShare } from '$lib/campaign/decks/card-views';
import { COVERAGE_AWARDS, type CoverageAward } from '$lib/campaign/profile/profile-settings';
import { getProfileContext } from './profile-context';

/** The coverage award a share gets, of those the profile's settings give. Call while a component
 *  initializes. */
export function profileAwards(): (share: UsageShare) => CoverageAward | null {
	const ctx = getProfileContext();
	return (share) => coverageAward(share, ctx?.payload?.settings.coverageAwards ?? COVERAGE_AWARDS);
}
