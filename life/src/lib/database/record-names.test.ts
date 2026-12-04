import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';

import { campaignName, familyName, scenarioTitle } from './record-names';

describe('record names', () => {
	it('names a known campaign and passes an unknown or empty code through', () => {
		expect(campaignName('notz')).toBe('Night of the Zealot');
		expect(campaignName('not-a-campaign')).toBe('not-a-campaign');
		expect(campaignName('')).toBe('');
	});

	it('names a campaign-data family and passes an unknown one through', () => {
		expect(familyName('notz')).toBe(getCampaignLog('notz')?.db.name);
		expect(familyName('nope')).toBe('nope');
	});

	it('de-slugs a scenario that has no name', () => {
		expect(scenarioTitle(undefined, 'the_gathering')).toBe('The Gathering');
		const log = getCampaignLog('notz');
		const id = log?.db.scenarios[0] ?? '';
		expect(scenarioTitle(log, id)).toBe(
			log?.en.scenarioNames?.[id] ?? scenarioTitle(undefined, id)
		);
	});
});
