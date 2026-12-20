import { describe, expect, it } from 'vitest';
import { isCampaignRoute, isMajorLeagueArkhamRoute, PROFILE_ROUTES } from './profile-routes';

const pages = Object.keys(import.meta.glob('/src/routes/p/**/+page*.svelte')).map((path) =>
	path.replace('/src/routes', '').replace(/\/\+page(@[^/]*)?\.svelte$/, '')
);

describe('the profile pages readied to open offline', () => {
	it('are every page under /p but the layout editors', () => {
		expect([...PROFILE_ROUTES].sort()).toEqual(
			pages.filter((id) => !id.endsWith('/customize')).sort()
		);
	});

	it('tell apart those with only campaign data', () => {
		expect(PROFILE_ROUTES.filter(isCampaignRoute)).toHaveLength(5);
	});

	it('tell apart those of Major League Arkham', () => {
		expect(PROFILE_ROUTES.filter(isMajorLeagueArkhamRoute)).toHaveLength(1);
	});
});
