import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { buildPtc } from './ptc';

function rec(logs: string[], scenarioResolutions: Record<string, string>): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty: 'standard',
		recordedLogs: new Set(logs.map((id) => `campaign_notes.${id}`)),
		crossedLogs: new Set(),
		recordedSectionItems: {}
	};
	return { campaignCode: 'ptc', recorded, manual: new Set(), scenarioResolutions };
}

const lastStop = (r: CampaignRecord) => buildPtc([r])!.tokenRuns.mostA!.tokenRoute.at(-1)!;

describe('buildPtc chaos-token route', () => {
	it('ends at Black Stars Rise when Carcosa merged there', () => {
		const r = rec(['carcosa_merged'], { the_pallid_mask: 'R1', black_stars_rise: 'R3' });
		expect(lastStop(r)).toEqual({ scenario: 'black_stars_rise', mix: ['cultist', 'cultist'] });
		const dimCarcosa = buildPtc([r])!.tokenMixes.find((t) => t.scenario === 'dim_carcosa')!;
		expect(dimCarcosa.mixes.every((m) => m.plays.total === 0)).toBe(true);
	});

	it('reaches Dim Carcosa when Carcosa merged at its Resolution 4', () => {
		const r = rec(['carcosa_merged'], { black_stars_rise: 'R1', dim_carcosa: 'R4' });
		const mix = ['cultist', 'cultist', 'tablet', 'tablet'];
		expect(lastStop(r)).toEqual({ scenario: 'dim_carcosa', mix });
		const dimCarcosa = buildPtc([r])!.tokenMixes.find((t) => t.scenario === 'dim_carcosa')!;
		expect(dimCarcosa.mixes.find((m) => m.mix.join() === mix.join())!.plays.total).toBe(1);
	});
});
