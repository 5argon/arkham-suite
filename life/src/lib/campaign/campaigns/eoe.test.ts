import { describe, expect, it } from 'vitest';
import type { CampaignRecord } from '../records/campaign-record';
import { buildEoe } from './eoe';

function rec(keys: string[], route: string[] = [], crossed: string[] = []): CampaignRecord {
	return {
		campaignCode: 'eoe',
		recorded: {
			difficulty: 'standard',
			recordedLogs: new Set(keys),
			crossedLogs: new Set(crossed),
			recordedSectionItems: {}
		},
		manual: new Set(),
		route
	};
}

describe('The Heart of Madness, Part I', () => {
	it('ranks plays by seals placed, and counts the improper seal apart', () => {
		const blob = buildEoe([
			rec(['seals_placed.seal_a', 'seals_placed.seal_b', 'seals_placed.seal_c']),
			rec(['seals_placed.seal_a', 'seals_placed.seal_b', 'seals_placed.seal_c']),
			// Got through with no seal active: only the route says it was there.
			rec([], ['the_heart_of_madness_part_1', 'the_other_side']),
			rec(['campaign_notes.the_seal_was_used_improperly']),
			// Never reached it.
			rec(['campaign_notes.team_fled_to_the_mountains'], ['ice_and_death_part_3'])
		])!;
		const placed = blob.heartOfMadness.mostSeals.flatMap((d) => d.plays.map((p) => p.score));
		expect(placed).toEqual([3, 3, 0]);
		expect(blob.heartOfMadness.improper.total).toBe(1);
	});
});

describe('supplies', () => {
	it('counts each recovered supply, then whether it was kept or crossed off as lost', () => {
		const sledge = 'supplies_recovered.wooden_sledge';
		const radio = 'supplies_recovered.small_radio';
		const blob = buildEoe([
			rec([sledge, radio]),
			rec([sledge, radio], [], [sledge]),
			rec([radio], [], [radio])
		])!;
		expect(blob.suppliesRecovered.wooden_sledge.total).toBe(2);
		expect(blob.suppliesRecovered.small_radio.total).toBe(3);
		expect(blob.suppliesKept.wooden_sledge.total).toBe(1);
		expect(blob.suppliesKept.small_radio.total).toBe(2);
		expect(blob.suppliesLost.wooden_sledge.total).toBe(1);
		expect(blob.suppliesLost.small_radio.total).toBe(1);
	});
});
