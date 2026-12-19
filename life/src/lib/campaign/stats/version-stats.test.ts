import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { highscoreOf } from '../utils/scenario-reward';
import { buildScenarioStats } from './scenario-stats';

function rec(
	campaignCode: string,
	difficulty: string,
	logs: string[],
	extra: Partial<CampaignRecord> = {}
): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty,
		recordedLogs: new Set(logs),
		crossedLogs: new Set(),
		recordedSectionItems: {}
	};
	return { campaignCode, recorded, manual: new Set(), ...extra };
}

const unionVersions = (records: CampaignRecord[], mergeReturnTo: boolean) =>
	buildScenarioStats(records, mergeReturnTo)
		.find((c) => c.family === 'tcu')
		?.scenarios.find((s) => s.scenario === 'union_and_disillusion')?.versions ?? [];

describe('version stats of a merged Return-to play', () => {
	const base = rec('tcu', 'standard', ['campaign_notes.sided_with_the_lodge'], {
		scenarioResolutions: { union_and_disillusion: 'no_resolution' },
		scenarioXp: { union_and_disillusion: 2 }
	});
	// A Return to The Circle Undone play records the scenario under its `return_to_` id.
	const returnTo = rec('rttcu', 'hard', ['campaign_notes.sided_with_the_lodge'], {
		scenarioResolutions: { return_to_union_and_disillusion: 'R1' },
		scenarioXp: { return_to_union_and_disillusion: 5 }
	});

	it('counts its resolution, verdict and reward on the version it faced', () => {
		const v1 = unionVersions([base, returnTo], true).find((v) => v.value === 'I')!;
		expect(v1.plays).toEqual({ total: 2, byDifficulty: { standard: 1, hard: 1 } });
		expect(v1.tallies).toEqual({
			no_resolution: { total: 1, byDifficulty: { standard: 1 } },
			R1: { total: 1, byDifficulty: { hard: 1 } }
		});
		expect(v1.succeed).toEqual({ total: 1, byDifficulty: { hard: 1 } });
		expect(v1.failed).toEqual({ total: 1, byDifficulty: { standard: 1 } });
		expect(v1.best).toBe(5);
		expect(v1.bestByDifficulty).toEqual({ standard: 2, hard: 5 });
	});

	it('leaves it out of the base family when Return-to plays are not merged', () => {
		const v1 = unionVersions([base, returnTo], false).find((v) => v.value === 'I')!;
		expect(v1.plays.total).toBe(1);
		expect(v1.best).toBe(2);
	});
});

describe('the campaign that holds a highscore', () => {
	const play = (id: string, difficulty: string, xp: number, date: number) =>
		rec('tcu', difficulty, ['campaign_notes.sided_with_the_lodge'], {
			campaignId: id,
			finishDate: date,
			scenarioResolutions: { union_and_disillusion: 'R1' },
			scenarioXp: { union_and_disillusion: xp }
		});
	const union = (records: CampaignRecord[]) =>
		buildScenarioStats(records, true)
			.find((c) => c.family === 'tcu')
			?.scenarios.find((s) => s.scenario === 'union_and_disillusion');

	it('is the one with the most, and on a tie the harder difficulty, then the newer play', () => {
		const s = union([
			play('early-standard', 'standard', 5, 10),
			play('late-hard', 'hard', 5, 30),
			play('early-hard', 'hard', 5, 20),
			play('low', 'expert', 3, 5)
		])!;
		expect([s.best, s.bestCampaignId]).toEqual([5, 'late-hard']);
		expect(s.versions?.find((v) => v.value === 'I')?.bestCampaignId).toBe('late-hard');
	});

	it('is the one that recorded 0 when none did better, unlike a box left empty', () => {
		const zero = union([play('zero', 'standard', 0, 10)])!;
		expect([highscoreOf(zero), zero.bestCampaignId]).toEqual([0, 'zero']);
		expect(
			highscoreOf(union([play('zero', 'standard', 0, 10), play('two', 'standard', 2, 20)]))
		).toBe(2);
		const { scenarioXp: _, ...empty } = play('empty', 'standard', 0, 10);
		expect(highscoreOf(union([empty]))).toBeNull();
	});
});
