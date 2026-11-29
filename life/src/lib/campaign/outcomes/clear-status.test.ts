import { describe, expect, it } from 'vitest';
import { getCampaignLog, type RecordedCampaignState } from '@5argon/arkham-campaign-data';
import {
	buildClearGrid,
	buildEndings,
	DWL_WIN_LOST_FOREVER_KEY,
	playClearState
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
		expect(tcu.byTier.standard).toBe('cleared'); // cleared beats special at the same tier
		expect(tcu.byTier.hard).toBe('attempted');
		expect(tcu.byTier.expert).toBeUndefined();
		const rttcu = grid.find((g) => g.family === 'rttcu')!;
		expect(rttcu.plays).toBe(1); // still first-class as its own family
		expect(rttcu.byTier.standard).toBe('special');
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
		expect(byFamily.notz.byTier.standard).toBe('cleared');
		expect(byFamily.tfa.byTier.expert).toBe('cleared');
	});
});

describe('DWL Lost in Time and Space R2', () => {
	const act4 = { 'lost_in_time_and_space.final_act': 'act_4' };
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
			scenarioChoices: act4
		};
		for (const family of ['dwl', 'rtdwl']) {
			const e = buildEndings([play])
				.find((c) => c.family === family)!
				.endings.find((x) => x.key === DWL_WIN_LOST_FOREVER_KEY)!;
			expect(e).toMatchObject({
				kind: 'win',
				tally: { total: 1, byTier: { hard: 1 } },
				nonLog: true
			});
		}
	});
});
