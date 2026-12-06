import { coverageAward, type UsageShare } from '$lib/campaign/decks/card-views';
import {
	COVERAGE_AWARDS,
	readCoverageIndicators,
	type CoverageAward,
	type CoverageIndicators
} from '$lib/campaign/profile/profile-settings';
import { getProfileContext } from './profile-context';

/** The coverage award a share gets, of those the profile's settings give. Call while a component
 *  initializes. */
export function profileAwards(): (share: UsageShare) => CoverageAward | null {
	const ctx = getProfileContext();
	return (share) => coverageAward(share, ctx?.payload?.settings.coverageAwards ?? COVERAGE_AWARDS);
}

/** How the profile's settings show an award: stars, the gauge's tone, the border's. Call while a
 *  component initializes; outside a profile, stars only. */
export function profileCoverageIndicators(): () => CoverageIndicators {
	const ctx = getProfileContext();
	return () => readCoverageIndicators(ctx?.payload?.settings.coverageIndicators);
}
