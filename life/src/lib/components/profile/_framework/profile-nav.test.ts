import { describe, expect, it } from 'vitest';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import { campaignsNav, cardsNav, homeNav, investigatorsNav, profileCrumbs } from './profile-nav';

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

	it('names a by-stat page', () => {
		const crumbs = profileCrumbs(`${base}/investigators/willpower`, base, payload);
		expect(crumbs.map((c) => c.label)).toEqual(['Investigators', 'Willpower 4+']);
		expect(profileCrumbs(`${base}/investigators/other`, base, payload)[1].label).toBe('Other');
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

describe('campaignsNav', () => {
	const grid = (family: string) => ({ family, name: family.toUpperCase(), plays: 1, owned: true });
	const played = (family: string) => ({ family, plays: 1 });
	const data = (combined: boolean) =>
		({
			clearGrid: [
				grid('notz'),
				grid('dwl'),
				grid('tskc'),
				...(combined ? [] : [grid('rtdwl')]),
				grid('boa')
			],
			winLossRecord: [
				played('dwl'),
				played('tskc'),
				played('boa'),
				...(combined ? [] : [played('rtdwl')])
			]
		}) as unknown as ProfilePayload;

	it('links every tracked campaign, by chapter, in campaign order, dimming those not played', () => {
		const groups = campaignsNav(data(false), base);
		expect(groups.map((g) => g.links.map((l) => l.campaignCode))).toEqual([
			['notz', 'dwl', 'tsk'],
			['rtdwl'],
			['boa']
		]);
		expect(groups[0].links.map((l) => !!l.unplayed)).toEqual([true, false, false]);
		expect(groups[0].links[0].href).toBe(`${base}/campaigns/notz`);
	});

	it('has no Return-to chapter while Return-to boxes are combined', () => {
		expect(campaignsNav(data(true), base).map((g) => g.links.length)).toEqual([3, 1]);
	});
});

describe('homeNav', () => {
	const labels = (showStandalones: boolean, tease: boolean) =>
		homeNav(
			{
				...payload,
				settings: { ...DEFAULT_PROFILE_SETTINGS, showStandalones }
			} as ProfilePayload,
			base,
			tease
		)[0].links.map((l) => l.href.slice(base.length));

	it('links the Standalones page only while standalones are tracked, teaser or not', () => {
		expect(labels(true, false)).toContain('/standalones');
		expect(labels(false, false)).not.toContain('/standalones');
		expect(labels(true, true)).toContain('/standalones');
		expect(labels(false, true)).not.toContain('/standalones');
		expect(labels(false, true)).toContain('/campaigns');
	});
});
