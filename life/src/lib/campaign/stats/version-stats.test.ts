import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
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
