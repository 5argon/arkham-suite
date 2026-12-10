import { describe, expect, it } from 'vitest';
import type { CampaignRecord } from '../../records/campaign-record';
import { buildTsk } from './profile';

let next = 0;
function rec(keys: string[], bag?: Record<string, number>): CampaignRecord {
	next += 1;
	return {
		campaignId: `c${next}`,
		campaignCode: 'tskc',
		finishDate: next,
		recorded: {
			difficulty: 'standard',
			recordedLogs: new Set(keys.map((k) => (k.includes('.') ? k : `campaign_notes.${k}`))),
			crossedLogs: new Set(),
			recordedSectionItems: {},
			...(bag ? { finalChaosBag: bag } : {})
		},
		manual: new Set(),
		route: []
	} as CampaignRecord;
}

const scores = (top: { plays: { score: number }[] }[]) =>
	top.flatMap((d) => d.plays.map((p) => p.score));

describe('The Scarlet Keys scoreboards', () => {
	it('ranks the epilogue by Foundation Trust over Cell Deception, only plays that reached it', () => {
		const blob = buildTsk([
			rec(['cell_hid_the_truth_from_taylor', 'cell_was_dismantled']),
			rec([
				'cell_told_the_truth_to_taylor',
				'cell_is_assisting_agent_sirry',
				'cell_was_given_a_permanent_position'
			]),
			rec(['cell_told_the_truth_to_taylor'])
		])!;
		expect(scores(blob.mostTrustOverDeception)).toEqual([2, -1]);
		expect(blob.mostTrustOverDeception[0].plays[0]).toMatchObject({ trust: 2, deception: 0 });
	});

	it('ranks trials by nays over yeas, the votes beside each', () => {
		const blob = buildTsk([
			rec(['cell_escaped_the_red_coterie']),
			rec(['red_coterie_spared_the_cell', 'cell_aided_the_knight', 'ece_trusts_the_cell'])
		])!;
		const plays = blob.mostNayOverYea.flatMap((d) => d.plays);
		expect(plays).toHaveLength(2);
		for (const p of plays) expect(p.score).toBe(p.votes!.nay - p.votes!.yea);
		expect(plays[0].score).toBeGreaterThanOrEqual(plays[1].score);
	});

	it('leaves a bag without a token off that token’s scoreboard', () => {
		const blob = buildTsk([rec([], { tablet: 0, elder_thing: 2 })])!;
		expect(scores(blob.mostTablet)).toEqual([]);
		expect(scores(blob.mostElderThing)).toEqual([2]);
	});
});
