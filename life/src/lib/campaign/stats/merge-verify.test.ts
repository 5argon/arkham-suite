import { describe, expect, it } from 'vitest';
import { getCampaignLog, playableScenarios } from '@5argon/arkham-campaign-data';
import { buildScenarioStats } from './scenario-stats';
import { buildEndings, buildWinLossRecord } from '../outcomes/clear-status';
import { buildPtc } from '../campaigns/ptc';
import { buildTfa } from '../campaigns/tfa';
import { originalScenarioOf, RT_PAIRS } from '../records/campaign-family';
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

describe('Return-to Extra questions', () => {
	it.each(RT_PAIRS)(
		'$rt asks every question $base asks, on the scenario a play records',
		(pair) => {
			const base = getCampaignLog(pair.base)!;
			const rt = getCampaignLog(pair.rt)!;
			for (const scenario of playableScenarios(rt)) {
				const original = originalScenarioOf(pair.rt, scenario);
				const asked = base.db.scenarioMeta?.find((m) => m.id === original)?.choices ?? [];
				const own = rt.db.scenarioMeta?.find((m) => m.id === scenario)?.choices ?? [];
				for (const c of asked) {
					const label = (log: typeof base, id: string) =>
						log.en.scenarioChoices?.[`${id}.${c.id}`]?.label;
					expect(
						own.map((o) => o.id),
						`${scenario}.${c.id}`
					).toContain(c.id);
					expect(label(rt, scenario), `${scenario}.${c.id}`).toBe(label(base, original));
				}
			}
		}
	);

	const play = (campaignCode: string, scenarioChoices: Record<string, string>): CampaignRecord =>
		({
			campaignCode,
			recorded: { difficulty: 'standard', recordedLogs: new Set() },
			scenarioChoices,
			manual: new Set()
		}) as unknown as CampaignRecord;

	it('a Return to The Path to Carcosa play reaches the PtC widgets', () => {
		const ptc = buildPtc([
			play('rtptc', {
				'return_to_curtain_call.act_2b': 'alaran_mists',
				'return_to_the_last_king.slain_vips': '03077',
				'a_phantom_of_truth.slew_vip': 'slain',
				'a_phantom_of_truth.doubt_conviction': 'doubt'
			})
		])!;
		expect(ptc.curtainCall.act2b.find((a) => a.id === 'alaran_mists')?.plays.total).toBe(1);
		expect(ptc.lastKing.slainVips['03077'].total).toBe(1);
		expect(ptc.vipHelp.a_phantom_of_truth.slainHere.total).toBe(1);
		expect(ptc.dcRuns.mostB?.beads).toContainEqual({
			scenario: 'a_phantom_of_truth',
			side: 'doubt',
			amount: 1
		});
	});

	it('a Return to The Forgotten Age play reaches the TFA widgets', () => {
		const tfa = buildTfa([
			play('rttfa', {
				'return_to_heart_of_the_elders_part_1.consult': 'journal',
				'return_to_the_depths_of_yoth.final_depth': '4'
			})
		])!;
		expect(tfa.heartOfElders.consultJournal.total).toBe(1);
		expect(tfa.depthsOfYoth.finalDepth).toEqual({ max: 4, min: 4 });
	});
});
