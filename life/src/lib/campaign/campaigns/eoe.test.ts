import { describe, expect, it } from 'vitest';
import type { CampaignRecord } from '../records/campaign-record';
import { buildEoe } from './eoe';

function rec(keys: string[], route: string[] = []): CampaignRecord {
	return {
		campaignCode: 'eoe',
		recorded: {
			difficulty: 'standard',
			recordedLogs: new Set(keys),
			crossedLogs: new Set(),
			recordedSectionItems: {}
		},
		manual: new Set(),
		route
	};
}

describe('The Heart of Madness, Part I', () => {
	it('counts plays by seals placed, and the improper seal apart', () => {
		const blob = buildEoe([
			rec(['seals_placed.seal_a', 'seals_placed.seal_b', 'seals_placed.seal_c']),
			rec(['seals_placed.seal_a', 'seals_placed.seal_b', 'seals_placed.seal_c']),
			// Got through with no seal active: only the route says it was there.
			rec([], ['the_heart_of_madness_part_1', 'the_other_side']),
			rec(['campaign_notes.the_seal_was_used_improperly']),
			// Never reached it.
			rec(['campaign_notes.team_fled_to_the_mountains'], ['ice_and_death_part_3'])
		])!;
		const placed = Object.fromEntries(
			Object.entries(blob.heartOfMadness.sealsPlaced).map(([n, t]) => [n, t.total])
		);
		expect(placed).toEqual({ '3': 2, '0': 1 });
		expect(blob.heartOfMadness.improper.total).toBe(1);
	});
});
