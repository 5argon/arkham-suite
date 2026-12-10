import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { TDC_ARTIFACTS, buildTdc } from './tdc';

function rec(logs: string[], finishDate = 0): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty: 'standard',
		recordedLogs: new Set(logs),
		crossedLogs: new Set(),
		recordedSectionItems: {},
		finalChaosBag: {}
	};
	return { campaignCode: 'tdc', recorded, manual: new Set(), finishDate };
}

const artifacts = (ids: string[]) => ids.map((id) => `artifacts_earned.${id}`);

describe('The Drowned City artifacts', () => {
	it('the Sepulchre of the Sleeper needs the five artifacts earned before The Horror in Clay', () => {
		const five = TDC_ARTIFACTS.filter((id) => id !== 'clah_horror');
		const tdc = buildTdc([
			rec(artifacts(five)),
			rec(artifacts(TDC_ARTIFACTS)),
			rec(artifacts(five.slice(1)))
		])!;
		expect(tdc.artifacts.allFive.total).toBe(2);
		expect(tdc.artifacts.allSix.total).toBe(1);
		expect(tdc.artifacts.mostEarned[0].plays.map((p) => p.score)).toEqual([6, 5, 4]);
	});
});

describe('The Drowned City tasks and the flood', () => {
	const tdc = buildTdc([
		rec(
			[
				'hidden.picked_walk_in_faith',
				'hidden.picked_do_no_harm',
				'hidden.tasks_done',
				'campaign_notes.walk_in_faith_succeed',
				'campaign_notes.cthulhu_was_banished',
				'flooded_neighborhoods.southside',
				'flooded_neighborhoods.st_marys_hospital'
			],
			2
		),
		// Still on the expedition: no task was judged and the finale wasn't reached.
		rec(['hidden.picked_walk_in_faith'], 3)
	])!;

	it('counts each task taken and completed, ranking only plays that reached Return to Arkham', () => {
		expect(tdc.tasks.picked.walk_in_faith.total).toBe(2);
		expect(tdc.tasks.completed.walk_in_faith.total).toBe(1);
		expect(tdc.tasks.completed.do_no_harm).toBeUndefined();
		expect(tdc.tasks.mostCompleted[0].plays.map((p) => [p.score, p.cards])).toEqual([
			[1, ['11754a']]
		]);
	});

	it('ranks the flooded neighborhoods of plays that reached the end of the finale', () => {
		expect(tdc.fewestFlooded[0].plays.map((p) => p.score)).toEqual([2]);
	});
});
