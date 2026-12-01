import { describe, expect, it } from 'vitest';
import { buildScenarioStats } from './scenario-stats';
import { buildEndings, buildWinLossRecord } from '../outcomes/clear-status';
import type { CampaignRecord } from '../records/campaign-record';

function rec(campaignCode: string, scenario: string, resolution: string): CampaignRecord {
	return {
		campaignCode,
		recorded: { difficulty: 'standard', recordedLogs: new Set([`campaign_notes.${resolution}`]) },
		scenarioResolutions: { [scenario]: resolution },
		manual: new Set()
	} as unknown as CampaignRecord;
}

describe('Return-to merge', () => {
	const rttfaPlay = () => [rec('rttfa', 'return_to_the_untamed_wilds', 'R1')];

	it('merge ON: an rttfa play counts in the original scenario of the base tfa family', () => {
		const out = buildScenarioStats(rttfaPlay(), true);
		const tfa = out.find((c) => c.family === 'tfa');
		expect(tfa, 'base tfa family should exist from RT-only plays').toBeTruthy();
		expect(tfa!.scenarios.some((s) => s.scenario.startsWith('return_to_'))).toBe(false);
		const wilds = tfa!.scenarios.find((s) => s.scenario === 'the_untamed_wilds')!;
		expect(wilds.plays.total).toBe(1);
		expect(wilds.visited).toEqual(['R1']);
		expect(wilds.succeed?.total).toBe(1);
		expect(
			out.find((c) => c.family === 'rttfa'),
			'rttfa still first-class'
		).toBeTruthy();
	});

	it('merge ON: a Return-to reward counts in the original row, with no Return-to rows', () => {
		const play = { ...rttfaPlay()[0], scenarioXp: { return_to_the_untamed_wilds: 3 } };
		const tfa = buildScenarioStats([play], true).find((c) => c.family === 'tfa')!;
		expect(tfa.scenarios.filter((s) => s.scenario.startsWith('return_to_'))).toEqual([]);
		expect(tfa.scenarios.find((s) => s.scenario === 'the_untamed_wilds')).toMatchObject({
			best: 3,
			plays: { total: 1 }
		});
	});

	it('merge ON: a resolution only the Return-to version has joins the original with its verdict', () => {
		const out = buildScenarioStats([rec('rttcu', 'return_to_before_the_black_throne', 'R6')], true);
		const throne = out
			.find((c) => c.family === 'tcu')!
			.scenarios.find((s) => s.scenario === 'before_the_black_throne')!;
		expect(throne.resolutions.at(-1)).toBe('R6');
		expect(throne.verdicts.R6).toBe('win');
		expect(throne.succeed?.total).toBe(1);
	});

	it('merge OFF: an rttfa play stays only under rttfa, with the original verdicts', () => {
		const out = buildScenarioStats(rttfaPlay(), false);
		expect(out.find((c) => c.family === 'tfa')).toBeFalsy();
		const wilds = out
			.find((c) => c.family === 'rttfa')!
			.scenarios.find((s) => s.scenario === 'return_to_the_untamed_wilds')!;
		expect(wilds.succeed?.total).toBe(1);
	});

	it('win/loss + endings: rttfa play appears under tfa (merge) but not (no merge)', () => {
		expect(buildWinLossRecord(rttfaPlay(), true).find((r) => r.family === 'tfa')).toBeTruthy();
		expect(buildWinLossRecord(rttfaPlay(), false).find((r) => r.family === 'tfa')).toBeFalsy();
		expect(buildEndings(rttfaPlay(), true).find((e) => e.family === 'tfa')).toBeTruthy();
	});

	it('hideReturnTo: win/loss drops the separate rttfa row', () => {
		expect(
			buildWinLossRecord(rttfaPlay(), true, true).find((r) => r.family === 'rttfa')
		).toBeFalsy();
		expect(
			buildWinLossRecord(rttfaPlay(), true, true).find((r) => r.family === 'tfa')
		).toBeTruthy();
	});
});
