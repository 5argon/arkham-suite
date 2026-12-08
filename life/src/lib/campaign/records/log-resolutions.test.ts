import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from './campaign-record';
import { logOnlyRecord, logResolutionsOf, namedByLog, narrowedVerdict } from './log-resolutions';

const tsk = getCampaignLog('tskc')!;
const notes = (...ids: string[]) => new Set(ids.map((id) => `campaign_notes.${id}`));

describe('resolutions read from the campaign log', () => {
	it("name Dancing Mad's Resolution 1 from Desi's debt", () => {
		const read = logResolutionsOf(
			tsk,
			notes('cell_made_a_deal_with_desi', 'desi_is_in_your_debt', 'know_the_passphrase')
		);
		expect(read.dancing_mad).toEqual(['R1']);
		expect(namedByLog(read).dancing_mad).toBe('R1');
	});

	it('narrow a loss to Resolution 2 or no resolution, naming neither', () => {
		const read = logResolutionsOf(
			tsk,
			notes(
				'cell_has_been_ambushed',
				'cell_did_not_discover_the_truth_in_havana',
				'have_not_seen_the_last_of_desi'
			)
		);
		expect(read.dancing_mad).toEqual(['no_resolution', 'R2']);
		expect(namedByLog(read).dancing_mad).toBeUndefined();
	});

	it('leave out a scenario none of whose own notes are recorded', () => {
		expect(logResolutionsOf(tsk, notes('desi_is_in_your_debt')).on_thin_ice).toBeUndefined();
		expect(logResolutionsOf(tsk, new Set())).toEqual({});
	});

	it('fit no resolution when the notes of two endings are both recorded', () => {
		const read = logResolutionsOf(
			tsk,
			notes(
				'desi_is_in_your_debt',
				'know_the_passphrase',
				'cell_did_not_discover_the_truth_in_havana'
			)
		);
		expect(read.dancing_mad).toEqual([]);
	});
});

describe('a narrowed result', () => {
	const verdicts = { no_resolution: 'loss', R1: 'win', R2: 'loss' } as const;
	const rec = (r: Partial<CampaignRecord>): CampaignRecord =>
		({ campaignCode: 'tskc', recorded: {}, manual: new Set(), ...r }) as CampaignRecord;

	it('counts when every candidate has the same result', () => {
		const r = rec({ logResolutions: { dancing_mad: ['no_resolution', 'R2'] } });
		expect(narrowedVerdict(r, 'dancing_mad', verdicts)).toBe('loss');
	});

	it('gives way to a resolution the play has', () => {
		const r = rec({
			scenarioResolutions: { dancing_mad: 'R2' },
			logResolutions: { dancing_mad: ['no_resolution', 'R2'] }
		});
		expect(narrowedVerdict(r, 'dancing_mad', verdicts)).toBeNull();
	});

	it('does not count candidates that disagree', () => {
		const r = rec({ logResolutions: { dancing_mad: ['R1', 'R2'] } });
		expect(narrowedVerdict(r, 'dancing_mad', verdicts)).toBeNull();
	});
});

describe('a play as Log-only mode counts it', () => {
	it('keeps only what the log tells', () => {
		const r = {
			campaignCode: 'tskc',
			recorded: {},
			manual: new Set(),
			scenarioXp: { dancing_mad: 5 },
			scenarioChoices: { 'x.y': 'z' },
			scenarioResolutions: { dancing_mad: 'R2', on_thin_ice: 'R1' },
			logResolutions: { dancing_mad: ['no_resolution', 'R2'], on_thin_ice: ['R1'] },
			scenarioTiers: { 'dead_heat.level': 'x' }
		} as unknown as CampaignRecord;
		const lo = logOnlyRecord(r);
		expect(lo.scenarioResolutions).toEqual({ on_thin_ice: 'R1' });
		expect(lo.scenarioXp).toBeUndefined();
		expect(lo.scenarioChoices).toBeUndefined();
		expect(lo.scenarioTiers).toEqual({});
	});
});
