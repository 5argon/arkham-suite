import { describe, expect, it } from 'vitest';
import { getCampaignLog, type RecordedCampaignState } from '@5argon/arkham-campaign-data';
import { playClearState, playReachedBest } from '../outcomes/clear-status';
import type { CampaignRecord } from '../records/campaign-record';
import { buildTic, TIC_MEMORIES } from './tic';

const note = (id: string) => `campaign_notes.${id}`;
const ESCAPED = 'escaped_yhanthlei';
const THWARTED = 'plot_of_the_deep_ones_was_thwarted';
const FLOOD = 'flood_has_begun';

/** Each Into the Maelstrom path and the notes the guide records on it. */
const PATHS: Record<string, string[]> = {
	thwartedNeither: [ESCAPED, THWARTED],
	harperComplete: [ESCAPED, THWARTED, 'agent_harpers_mission_is_complete'],
	richesLost: [ESCAPED, THWARTED, 'riches_of_the_deep_are_lost_forever'],
	harperCost: [ESCAPED, FLOOD, 'agent_harpers_mission_is_complete_at_what_cost'],
	richesDestroyed: [ESCAPED, FLOOD, 'riches_of_the_deep_are_destroyed_at_what_cost'],
	flooded: ['deep_ones_have_flooded_the_earth']
};
const recorded = (ids: string[]): RecordedCampaignState => ({
	difficulty: 'standard',
	recordedLogs: new Set(ids.map(note)),
	crossedLogs: new Set(),
	recordedSectionItems: {}
});

describe('Into the Maelstrom', () => {
	const tic = getCampaignLog('tic')!;

	it('escaping is no ending: the alignment and Agent Harper decide the result', () => {
		const result = (path: string) => {
			const r = recorded(PATHS[path]);
			return [playClearState(tic, r), playReachedBest(tic, r)];
		};
		expect(result('harperComplete')).toEqual(['cleared', true]);
		expect(result('richesLost')).toEqual(['cleared', true]);
		expect(result('thwartedNeither')).toEqual(['cleared', false]);
		expect(result('harperCost')).toEqual(['special', false]);
		expect(result('richesDestroyed')).toEqual(['special', false]);
		expect(result('flooded')).toEqual(['attempted', false]);
		expect(playClearState(tic, recorded([ESCAPED]))).toBeNull();
	});

	it('the finale counts one ending per play', () => {
		const records: CampaignRecord[] = Object.values(PATHS).map((ids) => ({
			campaignCode: 'tic',
			recorded: recorded(ids),
			manual: new Set()
		}));
		const endings = buildTic(records)!.finale.endings;
		expect(endings.map((e) => [e.id, e.kind, e.tally.total])).toEqual([
			['harper_complete', 'best', 1],
			['riches_lost', 'best', 1],
			['thwarted', 'win', 1],
			['harper_cost', 'special', 1],
			['riches_destroyed', 'special', 1],
			['flooded', 'loss', 1]
		]);
	});
});

describe('memories by scenario', () => {
	const play = (memories: string[]): CampaignRecord => ({
		campaignCode: 'tic',
		recorded: {
			...recorded([]),
			recordedLogs: new Set(memories.map((id) => `memories_recovered.${id}`))
		},
		manual: new Set()
	});

	it("counts the plays that recovered every memory a scenario's keys unlock", () => {
		const IN_TOO_DEEP = [
			'a_deal_with_joe_sargent',
			'a_followed_lead',
			'an_intervention',
			'a_jailbreak'
		];
		const all = buildTic([play(IN_TOO_DEEP), play(IN_TOO_DEEP.slice(1))])!.allScenarioMemories;
		expect(Object.keys(all)).toEqual([
			'the_pit_of_despair',
			'in_too_deep',
			'devil_reef',
			'a_light_in_the_fog'
		]);
		expect(all.in_too_deep.total).toBe(1);
		expect(all.the_pit_of_despair.total).toBe(0);
	});
});

describe('the horrible truth', () => {
	const recordOf = (keys: string[]): CampaignRecord => ({
		campaignCode: 'tic',
		recorded: {
			difficulty: 'standard',
			recordedLogs: new Set(keys),
			crossedLogs: new Set(),
			recordedSectionItems: {}
		},
		manual: new Set()
	});
	const fourteen = TIC_MEMORIES.filter((m) => m.id !== 'horrific_truth').map(
		(m) => `memories_recovered.${m.id}`
	);
	const truth = (keys: string[]) => buildTic([recordOf(keys)])!.memories.each.horrific_truth.total;

	it('follows from the other 14 and an ending the epilogue is read after', () => {
		expect(truth([...fourteen, note('riches_of_the_deep_are_lost_forever')])).toBe(1);
		expect(truth([...fourteen, note('agent_harpers_mission_is_complete')])).toBe(1);
	});

	it('not after an ending that skips the epilogue, nor with a memory missing', () => {
		expect(truth([...fourteen, note('riches_of_the_deep_are_destroyed_at_what_cost')])).toBe(0);
		expect(truth([...fourteen.slice(1), note('riches_of_the_deep_are_lost_forever')])).toBe(0);
	});
});
