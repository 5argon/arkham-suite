import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from './campaign-record';
import { bestPerTier, pickedCards, readPlay, tallyValueRows, difficultyOf } from './play';
import { subjectAmong, subjectPicks, subjectSet } from './subject';

function rec(difficulty: string | undefined, extra: Partial<CampaignRecord> = {}): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty,
		recordedLogs: new Set(['campaign_notes.kept', 'campaign_notes.spent']),
		crossedLogs: new Set(['campaign_notes.spent']),
		logCounts: {},
		recordedSectionItems: {}
	};
	return { campaignCode: 'ptc', recorded, manual: new Set(), ...extra };
}

describe('readPlay', () => {
	it('defaults a play without a difficulty to Standard', () => {
		expect(difficultyOf(rec(undefined))).toBe('standard');
		expect(readPlay(rec('hard')).difficulty).toBe('hard');
	});

	it('tells a crossed-off note from a recorded one', () => {
		const p = readPlay(rec('standard'));
		expect(p.crossed('spent')).toBe(true);
		expect(p.crossed('kept')).toBe(false);
		expect(p.crossed('never')).toBe(false);
	});

	it("reads a Return-to play's Extra inputs under the original scenario's id", () => {
		const p = readPlay(
			rec('standard', {
				campaignCode: 'rttfa',
				scenarioXp: { return_to_the_untamed_wilds: 4, tfa_prologue: 2 },
				scenarioChoices: { 'return_to_shattered_aeons.x': 'y' }
			})
		);
		expect(p.xp('the_untamed_wilds')).toBe(4);
		expect(p.xp('tfa_prologue')).toBe(2);
		expect(p.xp('the_doom_of_eztli')).toBeUndefined();
		expect(p.choice('shattered_aeons', 'x')).toBe('y');
	});

	it("pairs Dunwich's Return to The Essex County Express by its name", () => {
		const p = readPlay(
			rec('standard', {
				campaignCode: 'rtdwl',
				scenarioResolutions: { return_to_essex_county_express: 'R1' }
			})
		);
		expect(p.resolution('the_essex_county_express')).toBe('R1');
	});

	it('splits a card picker answer', () => {
		const p = readPlay(rec('standard', { scenarioChoices: { 's.cards': '01001,,01002' } }));
		expect(pickedCards(p, 's', 'cards')).toEqual(['01001', '01002']);
		expect(pickedCards(p, 's', 'none')).toEqual([]);
	});
});

describe('per-play number helpers', () => {
	const plays = [
		readPlay(rec('standard', { playerCount: 3 })),
		readPlay(rec('hard', { playerCount: 1 })),
		readPlay(rec('standard', { playerCount: 1 })),
		readPlay(rec('hard'))
	];
	const players = (p: (typeof plays)[number]) => p.rec.playerCount;

	it('tallies plays per value, lowest first, skipping plays without one', () => {
		expect(tallyValueRows(plays, players)).toEqual([
			{ value: 1, tally: { total: 2, byDifficulty: { hard: 1, standard: 1 } } },
			{ value: 3, tally: { total: 1, byDifficulty: { standard: 1 } } }
		]);
	});

	it('keeps the best value of each difficulty', () => {
		expect(bestPerTier(plays, players)).toEqual({ standard: 3, hard: 1 });
		expect(bestPerTier(plays, () => null)).toEqual({});
	});
});

describe('subject scoping', () => {
	// Parallel Roland Banks (90024) is Roland Banks (01001).
	const p = readPlay(
		rec('standard', {
			subjectInvestigators: ['90024'],
			scenarioChoices: {
				's.picks': 'a,b,c',
				's.picks_investigator': '01001,01002'
			}
		})
	);

	it('compares investigators at their canonical printing', () => {
		expect([...subjectSet(p)]).toEqual(['01001']);
		expect(subjectAmong(p, ['01002', '01001', '90024'])).toEqual(['01001', '01001']);
	});

	it("keeps the subject's picks and the unattributed ones, by position", () => {
		expect(subjectPicks(p, 's', 'picks')).toEqual([
			{ code: 'a', investigator: '01001' },
			{ code: 'c', investigator: null }
		]);
	});
});
