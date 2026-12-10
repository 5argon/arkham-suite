import { describe, expect, it } from 'vitest';
import { getCampaignLog, type RecordedCampaignState } from '@5argon/arkham-campaign-data';
import {
	buildClearGrid,
	buildEndings,
	buildWinLossRecord,
	DWL_WIN_LOST_FOREVER_KEY,
	playClearState,
	playScenarioVerdict
} from './clear-status';
import type { CampaignRecord } from '../records/campaign-record';

function rec(campaignCode: string, recorded: RecordedCampaignState): CampaignRecord {
	return { campaignCode, recorded, manual: new Set() };
}

const WIN = 'campaign_notes.azathoth_slumbers';
const LOSS = 'campaign_notes.azathoth_devoured_the_universe';
const LODGE = 'campaign_notes.true_work_of_silver_twilight_lodge_has_begun'; // special
const COVEN = 'campaign_notes.coven_of_keziah_holds_the_world_in_its_grasp'; // rttcu special

describe('playClearState', () => {
	const tcu = getCampaignLog('tcu')!;

	it('classifies win / loss / special / null by recorded outcome entry', () => {
		expect(playClearState(tcu, { recordedLogs: new Set([WIN]) })).toBe('cleared');
		expect(playClearState(tcu, { recordedLogs: new Set([LOSS]) })).toBe('attempted');
		expect(playClearState(tcu, { recordedLogs: new Set([LODGE]) })).toBe('special');
		expect(
			playClearState(tcu, { recordedLogs: new Set(['campaign_notes.mementos_collected']) })
		).toBeNull();
		expect(playClearState(tcu, {})).toBeNull();
	});

	it('a win outranks a co-recorded special/loss', () => {
		expect(playClearState(tcu, { recordedLogs: new Set([WIN, LODGE, LOSS]) })).toBe('cleared');
	});
});

describe('buildClearGrid', () => {
	const records = () => [
		rec('tcu', { difficulty: 'standard', recordedLogs: new Set([WIN]) }), // cleared @ standard
		rec('tcu', { difficulty: 'hard', recordedLogs: new Set([LOSS]) }), // attempted @ hard
		rec('tcu', { difficulty: 'standard', recordedLogs: new Set([LODGE]) }), // special @ standard (weaker than cleared)
		rec('rttcu', { difficulty: 'standard', recordedLogs: new Set([COVEN]) }) // rttcu special @ standard
	];

	it('merging (default): Return-to stays its own family AND folds into the base', () => {
		const grid = buildClearGrid(records());
		expect(grid).toHaveLength(2);
		const tcu = grid.find((g) => g.family === 'tcu')!;
		expect(tcu.plays).toBe(4); // 3 tcu + the folded rttcu play
		expect(tcu.byDifficulty.standard).toBe('cleared'); // cleared beats special at the same tier
		expect(tcu.byDifficulty.hard).toBe('attempted');
		expect(tcu.byDifficulty.expert).toBeUndefined();
		const rttcu = grid.find((g) => g.family === 'rttcu')!;
		expect(rttcu.plays).toBe(1); // still first-class as its own family
		expect(rttcu.byDifficulty.standard).toBe('special');
	});

	it('mergeReturnTo=false keeps Return-to fully separate from the base', () => {
		const grid = buildClearGrid(records(), false);
		expect(grid).toHaveLength(2);
		expect(grid.find((g) => g.family === 'tcu')!.plays).toBe(3); // without the rttcu play
		expect(grid.find((g) => g.family === 'rttcu')!.plays).toBe(1);
	});

	it('separates distinct families and defaults missing difficulty to standard', () => {
		const grid = buildClearGrid([
			rec('notz', { recordedLogs: new Set(['campaign_notes.umordhoth_repelled']) }), // win, no difficulty
			rec('tfa', {
				difficulty: 'expert',
				recordedLogs: new Set(['campaign_notes.mended_tear_in_time'])
			})
		]);
		const byFamily = Object.fromEntries(grid.map((g) => [g.family, g]));
		expect(byFamily.notz.byDifficulty.standard).toBe('cleared');
		expect(byFamily.tfa.byDifficulty.expert).toBe('cleared');
	});
});

describe('DWL Lost in Time and Space R2', () => {
	const act4 = { scenarioChoices: { 'lost_in_time_and_space.final_act': 'act_4' } };
	const dwl = getCampaignLog('dwl')!;

	it('Act 4 with no finale note is a win; a finale note decides otherwise', () => {
		expect(playClearState(dwl, { recordedLogs: new Set(['campaign_notes.x']) }, act4)).toBe(
			'cleared'
		);
		expect(playClearState(dwl, { recordedLogs: new Set(['campaign_notes.x']) })).toBeNull();
		const escaped = new Set(['campaign_notes.yog_sothoth_escaped']);
		expect(playClearState(dwl, { recordedLogs: escaped }, act4)).toBe('attempted');
	});

	it('counts the synthetic ending for Return to Dunwich too, as nonLog', () => {
		const play: CampaignRecord = {
			campaignCode: 'rtdwl',
			recorded: { difficulty: 'hard', recordedLogs: new Set(['campaign_notes.x']) },
			manual: new Set(),
			...act4
		};
		for (const family of ['dwl', 'rtdwl']) {
			const e = buildEndings([play])
				.find((c) => c.family === family)!
				.endings.find((x) => x.key === DWL_WIN_LOST_FOREVER_KEY)!;
			expect(e).toMatchObject({
				kind: 'win',
				tally: { total: 1, byDifficulty: { hard: 1 } },
				nonLog: true
			});
		}
	});

	it('reads the Act 4 answer a Return-to play records under its own scenario id', () => {
		const rtdwl = getCampaignLog('rtdwl')!;
		const recorded = { recordedLogs: new Set(['campaign_notes.x']) };
		const rtAct4 = { scenarioChoices: { 'return_to_lost_in_time_and_space.final_act': 'act_4' } };
		expect(playClearState(rtdwl, recorded, rtAct4)).toBe('cleared');
	});
});

describe('combining Return to The Dunwich Legacy', () => {
	// The original's best ending is Yog-Sothoth fleeing; Return to's is closing the tear.
	const FLED = 'campaign_notes.yog_sothoth_fled';
	const TEAR = 'campaign_notes.closed_tear';
	const records = [
		rec('dwl', { difficulty: 'standard', recordedLogs: new Set([TEAR]) }),
		rec('rtdwl', { difficulty: 'hard', recordedLogs: new Set([TEAR]) }),
		rec('dwl', { difficulty: 'standard', recordedLogs: new Set([FLED]) })
	];

	it('judges the best ending by the version each play was in, and keeps the Return-to share', () => {
		const [dwl] = buildWinLossRecord(records, true, true);
		expect(dwl.family).toBe('dwl');
		expect(dwl.plays).toBe(3);
		expect(dwl.wins).toBe(3);
		expect(dwl.best).toBe(2); // the Return-to tear and the original's flight
		expect(dwl.byDifficulty.standard.best).toBe(1);
		expect(dwl.byDifficulty.hard.best).toBe(1);
		expect(dwl.returnTo).toEqual({
			plays: 1,
			wins: 1,
			byDifficulty: { hard: { plays: 1, wins: 1 } }
		});
	});

	it('kept apart, each version has its own record and no Return-to share', () => {
		const rows = buildWinLossRecord(records, false, false);
		expect(rows.map((r) => [r.family, r.plays, r.best, r.returnTo])).toEqual([
			['dwl', 2, 1, undefined],
			['rtdwl', 1, 1, undefined]
		]);
	});

	it("lists the Return-to box's endings on the original while combining, even unplayed", () => {
		const [tcu] = buildEndings([], true, ['tcu']);
		expect(tcu.endings.map((e) => e.key)).toContain(COVEN);
		expect(tcu.endings.every((e) => e.tally.total === 0)).toBe(true);
		expect(buildEndings([], false, ['tcu'])[0].endings.map((e) => e.key)).not.toContain(COVEN);
	});
});

describe('Children of Blood: failed to stop the children of blood', () => {
	const cob = getCampaignLog('cob')!;
	const FAILED = 'campaign_notes.failed_to_stop_the_children_of_blood';
	const STOPPED = 'campaign_notes.stopped_the_children_of_blood';
	const failed = { recordedLogs: new Set([FAILED]) };
	const play = (resolution?: string): CampaignRecord => ({
		...rec('cob', { difficulty: 'standard', recordedLogs: new Set([FAILED]) }),
		...(resolution ? { scenarioResolutions: { blood_money: resolution } } : {})
	});

	it('is a loss from the log alone, and a win when Blood Money R2 was entered', () => {
		expect(playClearState(cob, failed)).toBe('attempted');
		expect(playClearState(cob, failed, { scenarioResolutions: { blood_money: 'R2' } })).toBe(
			'cleared'
		);
		expect(
			playClearState(cob, failed, { scenarioResolutions: { blood_money: 'no_resolution' } })
		).toBe('attempted');
		expect(playClearState(cob, { recordedLogs: new Set([STOPPED]) })).toBe('cleared');
	});

	it('lists the note twice, a loss and an Extra-only win, each counting its own plays', () => {
		const [e] = buildEndings([play(), play('R2'), play('no_resolution')]);
		const same = e.endings.filter((x) => x.text === e.endings.find((y) => y.key === FAILED)!.text);
		expect(same.map((x) => [x.kind, x.tally.total, x.nonLog ?? false])).toEqual([
			['loss', 2, false],
			['win', 1, true]
		]);
		const [record] = buildWinLossRecord([play(), play('R2'), play('no_resolution')]);
		expect([record.wins, record.losses]).toEqual([1, 2]);
	});
});

describe('each play counts once, at its strongest ending', () => {
	const tic = (ids: string[]): CampaignRecord =>
		rec('tic', {
			difficulty: 'standard',
			recordedLogs: new Set(ids.map((id) => `campaign_notes.${id}`))
		});

	it("Innsmouth's R5 also records the plot thwarted, but counts only as the best ending", () => {
		const [e] = buildEndings([
			tic([
				'escaped_yhanthlei',
				'plot_of_the_deep_ones_was_thwarted',
				'riches_of_the_deep_are_lost_forever'
			]),
			tic(['escaped_yhanthlei', 'plot_of_the_deep_ones_was_thwarted'])
		]);
		const count = (id: string) =>
			e.endings.find((x) => x.key === `campaign_notes.${id}`)?.tally.total;
		expect(count('riches_of_the_deep_are_lost_forever')).toBe(1);
		expect(count('plot_of_the_deep_ones_was_thwarted')).toBe(1);
		expect(e.endings.some((x) => x.key === 'campaign_notes.escaped_yhanthlei')).toBe(false);
	});
});

describe('playScenarioVerdict', () => {
	const verdicts = { no_resolution: 'loss', R1: 'win' };
	const act4 = (campaignCode: string, notes: string[] = []) => ({
		campaignCode,
		recorded: { recordedLogs: new Set(notes) },
		scenarioChoices: {
			[`${campaignCode === 'rtdwl' ? 'return_to_' : ''}lost_in_time_and_space.final_act`]: 'act_4'
		}
	});

	it("reads Lost in Time and Space's no resolution at Act 4 with no finale note as a win", () => {
		expect(
			playScenarioVerdict(act4('dwl'), 'lost_in_time_and_space', 'no_resolution', verdicts)
		).toBe('win');
		expect(
			playScenarioVerdict(act4('rtdwl'), 'lost_in_time_and_space', 'no_resolution', verdicts)
		).toBe('win');
	});

	it('keeps the loss when the loss note was recorded, and every other resolution as it is', () => {
		const lost = act4('dwl', ['campaign_notes.yog_sothoth_became_one_with_reality']);
		expect(playScenarioVerdict(lost, 'lost_in_time_and_space', 'no_resolution', verdicts)).toBe(
			'loss'
		);
		expect(playScenarioVerdict(act4('dwl'), 'lost_in_time_and_space', 'R1', verdicts)).toBe('win');
		expect(playScenarioVerdict(act4('dwl'), 'where_doom_awaits', 'no_resolution', verdicts)).toBe(
			'loss'
		);
	});
});
