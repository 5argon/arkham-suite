import { describe, expect, it } from 'vitest';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import {
	campaignsNav,
	cardsNav,
	homeNav,
	investigatorsNav,
	profileCrumbs,
	standalonesNav
} from './profile-nav';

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

	it('names a standalone page after its scenario', () => {
		const crumbs = profileCrumbs(`${base}/standalones/the-blob-that-ate-everything`, base, payload);
		expect(crumbs.map((c) => c.label)[1]).toBe('The Blob That Ate Everything');
		expect(hrefs('/standalones')).toEqual([`${base}/standalones`]);
	});

	it('names a Major League Arkham season page after its season, while the profile shows them', () => {
		const crumbs = (showMajorLeagueArkham: boolean) =>
			profileCrumbs(`${base}/standalones/mla/s1`, base, {
				...payload,
				settings: { ...DEFAULT_PROFILE_SETTINGS, showMajorLeagueArkham }
			}).map((c) => [c.label, c.href]);
		expect(crumbs(true)).toEqual([
			['Standalones', `${base}/standalones`],
			['Major League Arkham Season 1', `${base}/standalones/mla/s1`]
		]);
		expect(crumbs(false)).toEqual([['Standalones', `${base}/standalones`]]);
	});
});

describe('standalonesNav', () => {
	const nav = (seasons: number[], shown = true) =>
		standalonesNav(
			{
				standalones: [],
				majorLeagueArkham: seasons.map((season) => ({ season, plays: 1, rounds: [] })),
				settings: { ...DEFAULT_PROFILE_SETTINGS, showMajorLeagueArkham: shown }
			} as unknown as ProfilePayload,
			base
		);

	it('ends with a square for each Major League Arkham season played', () => {
		const mla = nav([1]).at(-1);
		expect(mla?.title).toBe('Major League Arkham');
		expect(mla?.links.map((l) => [l.href, l.mlaSeason])).toEqual([
			[`${base}/standalones/mla/s1`, 1]
		]);
		expect(nav([]).some((g) => g.title === 'Major League Arkham')).toBe(false);
		expect(nav([1], false).some((g) => g.title === 'Major League Arkham')).toBe(false);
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

	it('links every tracked campaign, by chapter, in campaign order, played or not', () => {
		const groups = campaignsNav(data(false), base);
		expect(groups.map((g) => g.links.map((l) => l.campaignCode))).toEqual([
			['notz', 'dwl', 'tsk'],
			['rtdwl'],
			['boa']
		]);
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
