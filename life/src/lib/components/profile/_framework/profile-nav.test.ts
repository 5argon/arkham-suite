import { describe, expect, it } from 'vitest';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { cardsNav, investigatorsNav, profileCrumbs } from './profile-nav';

const base = '/p/private/ABC-DEF-GHJ';
const payload = {
	standalones: [{ scenario: 'the_blob_that_ate_everything', name: 'The Blob That Ate Everything' }]
} as unknown as ProfilePayload;
const hrefs = (path: string) => profileCrumbs(`${base}${path}`, base, payload).map((c) => c.href);

describe('profileCrumbs', () => {
	it('is empty on the home page', () => {
		expect(profileCrumbs(base, base, payload)).toEqual([]);
		expect(profileCrumbs(`${base}/`, base, payload)).toEqual([]);
	});

	it('walks section, then page', () => {
		expect(hrefs('/cards/guardian')).toEqual([`${base}/cards`, `${base}/cards/guardian`]);
		expect(hrefs('/investigators/mystic')).toEqual([
			`${base}/investigators`,
			`${base}/investigators/mystic`
		]);
		expect(hrefs('/campaigns/tsk')).toEqual([`${base}/campaigns`, `${base}/campaigns/tsk`]);
	});

	it('names a standalone page after its scenario, from a pack or a campaign', () => {
		const pack = profileCrumbs(
			`${base}/standalones/pack/the_blob_that_ate_everything`,
			base,
			payload
		);
		expect(pack.map((c) => c.label)[1]).toBe('The Blob That Ate Everything');
		expect(hrefs('/standalones/campaign/tsk/some_scenario')).toEqual([
			`${base}/standalones`,
			`${base}/standalones/campaign/tsk/some_scenario`
		]);
		expect(hrefs('/standalones')).toEqual([`${base}/standalones`]);
	});
});

describe('section links', () => {
	it('every link stays inside the profile', () => {
		for (const group of [...cardsNav(base), ...investigatorsNav(base)])
			for (const link of group.links) expect(link.href.startsWith(`${base}/`)).toBe(true);
	});
});
