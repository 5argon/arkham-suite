import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { TDC_ARTIFACTS, buildTdc } from './tdc';

function rec(artifacts: string[]): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty: 'standard',
		recordedLogs: new Set(artifacts.map((id) => `artifacts_earned.${id}`)),
		crossedLogs: new Set(),
		recordedSectionItems: {},
		finalChaosBag: {}
	};
	return { campaignCode: 'tdc', recorded, manual: new Set() };
}

describe('The Drowned City artifacts', () => {
	it('the Sepulchre of the Sleeper needs the five artifacts earned before The Horror in Clay', () => {
		const five = TDC_ARTIFACTS.filter((id) => id !== 'clah_horror');
		const tdc = buildTdc([rec(five), rec(TDC_ARTIFACTS), rec(five.slice(1))])!;
		expect(tdc.artifacts.allFive.total).toBe(2);
		expect(tdc.artifacts.allSix.total).toBe(1);
	});
});
