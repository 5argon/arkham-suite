import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { investigatorCampaignsOf } from './investigator-campaigns';

describe('investigatorCampaignsOf', () => {
	const tdc = getCampaignLog('tdc')!;

	it('names each earlier campaign once, by the box the investigator came in', () => {
		// Roland, Zoey, Sefina, Leo, and Daniela Reyes from Edge of the Earth.
		expect(investigatorCampaignsOf(tdc, ['01001', '02001', '03003', '04001', '08001'])).toEqual(
			new Set(['notz', 'dwl', 'ptc', 'tfa', 'eote'])
		);
	});

	it('leaves out a starter deck, the play’s own box and the 2026 Core Set', () => {
		// Nathaniel Cho (a starter deck), Marion Tavares (The Drowned City), Daniela Reyes of the 2026
		// Core Set, which came after it.
		expect(investigatorCampaignsOf(tdc, ['60101', '11001', '12001', '01001'])).toEqual(
			new Set(['notz'])
		);
	});

	it('is not worked out for a campaign whose achievements never ask', () => {
		expect(investigatorCampaignsOf(getCampaignLog('tic')!, ['01001'])).toBeUndefined();
	});
});
