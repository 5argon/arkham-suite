import { describe, expect, it } from 'vitest';
import type { CampaignRecord } from '../records/campaign-record';
import { buildFhv, FHV_MEETABLE } from './fhv';

function rec(choices: Record<string, string>, keys: string[] = []): CampaignRecord {
	return {
		campaignCode: 'fhv',
		recorded: {
			difficulty: 'standard',
			recordedLogs: new Set(keys),
			crossedLogs: new Set(),
			recordedSectionItems: {}
		},
		scenarioChoices: choices,
		manual: new Set()
	};
}

describe('villagers met', () => {
	it('reads each villager card as the villager in campaign-log order', () => {
		expect(FHV_MEETABLE.written_in_rock).toEqual(['leah', 'simeon', 'river']);
		expect(FHV_MEETABLE.the_silent_heath).toEqual(['rachel', 'leah']);
		expect(FHV_MEETABLE.fhv_prologue).toHaveLength(8);
		expect(FHV_MEETABLE.the_second_evening).toBeUndefined();
	});

	it('counts the Codex answers, split by the Day/Night slot played on', () => {
		const blob = buildFhv([
			rec({
				'written_in_rock.played_on': 'day_1_day',
				'written_in_rock.codex_read': '10697'
			}),
			rec({
				'written_in_rock.played_on': 'day_2_day',
				'written_in_rock.codex_read': '10695'
			}),
			// Played on Day 3 without reading anyone: still a play there.
			rec({ 'written_in_rock.played_on': 'day_3_day' }),
			// A hidden Codex note is no read: the app also writes it for a villager who is away.
			rec({ 'written_in_rock.played_on': 'day_2_day' }, ['hidden.written_in_rock_codex_5']),
			// No one is out at Night.
			rec({ 'written_in_rock.played_on': 'day_1_night' })
		])!;
		const slots = blob.residentsBySlot.written_in_rock.map((d) => [
			d.slot,
			d.plays.total,
			Object.fromEntries(Object.entries(d.met).map(([v, t]) => [v, t.total]))
		]);
		// Night slots count their plays with no one to meet; Night 3 only shows once played.
		expect(slots).toEqual([
			['day_1_day', 1, { river: 1, simeon: 0 }],
			['day_1_night', 1, {}],
			['day_2_day', 2, { simeon: 1 }],
			['day_2_night', 0, {}],
			['day_3_day', 1, { leah: 0 }]
		]);
	});
});
