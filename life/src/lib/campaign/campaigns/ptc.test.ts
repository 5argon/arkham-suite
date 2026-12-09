import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { buildPtc, hasturVersionFromRecord } from './ptc';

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

describe('hasturVersionFromRecord', () => {
	const play = (
		counts: Record<string, number>,
		resolutions: Record<string, string> = {},
		logResolutions?: Record<string, string[]>
	): CampaignRecord => {
		const r = rec([], resolutions);
		return { ...r, recorded: { ...r.recorded, logCounts: counts }, logResolutions };
	};

	it('reads the setup rule off the log’s Doubt and Conviction', () => {
		expect(hasturVersionFromRecord(play({ doubt: 3 }, { dim_carcosa: 'R5' }))).toBe('I');
		expect(hasturVersionFromRecord(play({ doubt: 6, conviction: 1 }, { dim_carcosa: 'R5' }))).toBe(
			'II'
		);
		expect(hasturVersionFromRecord(play({ doubt: 3, conviction: 6 }, { dim_carcosa: 'R4' }))).toBe(
			'III'
		);
		// Equal at 6 or more: the players chose.
		expect(
			hasturVersionFromRecord(play({ doubt: 3, conviction: 3 }, { dim_carcosa: 'R5' }))
		).toBeNull();
	});

	it('takes the version a win names, and a play the log alone shows reaching Dim Carcosa', () => {
		expect(hasturVersionFromRecord(play({ doubt: 6 }, { dim_carcosa: 'R3' }))).toBe('III');
		expect(
			hasturVersionFromRecord(
				play({ doubt: 7, conviction: 2 }, {}, { dim_carcosa: ['R1', 'R2', 'R3'] })
			)
		).toBe('II');
		expect(hasturVersionFromRecord(play({ doubt: 7 }))).toBeNull();
	});
});
