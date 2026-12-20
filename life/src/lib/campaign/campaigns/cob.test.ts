import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { buildCob } from './cob';

const k = (id: string) => (id.includes('.') ? id : `campaign_notes.${id}`);

function rec(
	id: string,
	difficulty: string,
	logs: string[],
	blood?: number,
	scenarioResolutions?: Record<string, string>
): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty,
		recordedLogs: new Set(logs.map(k)),
		crossedLogs: new Set(),
		recordedSectionItems: {},
		finalChaosBag: blood === undefined ? {} : { skull: 2, blood }
	};
	return {
		campaignId: id,
		campaignCode: 'cob',
		recorded,
		manual: new Set(),
		...(scenarioResolutions ? { scenarioResolutions } : {})
	} as CampaignRecord;
}

// A: spared Julia, defeated Zburamoarte, Priscilla walked away, stopped the cult with 4 blood left.
const A = rec(
	'a',
	'standard',
	[
		'spared_julia_stern',
		'completed_their_search',
		'defeated_zburamoarte',
		'hidden.priscilla_done',
		'stopped_the_children_of_blood'
	],
	4
);
// B: killed Julia, left Zburamoarte alive, stopped the cult with 9 blood left.
const B = rec(
	'b',
	'hard',
	[
		'killed_julia_stern',
		'did_not_complete_their_search',
		'left_zburamoarte_alive',
		'stopped_the_children_of_blood'
	],
	9
);
// C: Julia got away, left to the cult's mercy, failed at the party with no bag recorded.
const C = rec('c', 'standard', [
	'failed_to_stop_julia_stern',
	'left_to_the_cults_mercy',
	'failed_to_stop_the_children_of_blood'
]);
// D: still in New Horizons; its bag does not count.
const D = rec('d', 'standard', ['spared_julia_stern'], 1);
// E: failed to stop the cult at Resolution 2, which still wins, with 0 blood left.
const E = rec(
	'e',
	'standard',
	['spared_julia_stern', 'defeated_zburamoarte', 'failed_to_stop_the_children_of_blood'],
	0,
	{ blood_money: 'R2' }
);

describe('buildCob', () => {
	const c = buildCob([A, B, C, D, E])!;

	it('tallies each scenario', () => {
		expect(c.plays).toBe(5);
		expect(c.newHorizons.leftToTheCultsMercy.total).toBe(1);
		expect(c.bloodMoney.priscillaWalkedAway.total).toBe(1);
	});

	it('counts each ending, Resolution 2 as its own', () => {
		expect(Object.fromEntries(c.endings.map((e) => [e.id, e.tally.total]))).toEqual({
			stopped: 2,
			failedButWon: 1,
			failed: 1
		});
	});

	it('reads the epilogue', () => {
		expect(c.epilogue.arkhamRecovers.total).toBe(1);
		expect(c.epilogue.juliaSeenAgain.total).toBe(1);
		expect(c.epilogue.rumorsReturn.byDifficulty).toEqual({ hard: 1 });
	});

	it('ranks the blood tokens of finished plays with a recorded bag', () => {
		const scores = (top: typeof c.mostBlood) =>
			top.map((d) => [d.difficulty, d.plays.map((p) => [p.campaignId, p.score])]);
		expect(scores(c.fewestBlood)).toEqual([
			[
				'standard',
				[
					['e', 0],
					['a', 4]
				]
			],
			['hard', [['b', 9]]]
		]);
		expect(scores(c.mostBlood)[0]).toEqual([
			'standard',
			[
				['a', 4],
				['e', 0]
			]
		]);
	});
});
