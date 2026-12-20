import { describe, expect, it } from 'vitest';
import {
	describeAchievementInference,
	evaluateInference,
	getCampaignLog
} from '@5argon/arkham-campaign-data';
import type { CampaignLogEntry } from '$lib/database/document';
import { RESERVED, toRecordedState } from './recorded-state';

const log = getCampaignLog('tdc')!;
const rule = (id: string) => log.db.achievements.find((a) => a.id === id)!.infer!;
const glyphs = (n: number): CampaignLogEntry[] =>
	'abcdefghijklmnopqrstuvwxyz'
		.slice(0, n)
		.split('')
		.map((c) => ({ key: `glyphs.tdc_rune_${c}`, section: 'glyphs', args: [] }));
const note = (id: string): CampaignLogEntry => ({
	key: `campaign_notes.${id}`,
	section: 'campaign_notes',
	args: []
});
const earned = (id: string, logs: CampaignLogEntry[]) =>
	evaluateInference(rule(id), toRecordedState(log, logs)) ?? null;

describe('The Drowned City glyph and Artifact achievements', () => {
	it('Alien School Graduate: every one of the 26 glyphs, finished or not', () => {
		expect(earned('alien_grad', glyphs(26))).toBe(true);
		expect(earned('alien_grad', glyphs(25))).toBe(false);
	});

	it('Alien School Dropout: no glyph in a campaign with an ending of any kind', () => {
		expect(earned('alien_dropout', [note('cthulhu_annihilated_the_city_of_arkham')])).toBe(true);
		expect(earned('alien_dropout', [note('halted_cthulhus_awakening')])).toBe(true);
		expect(earned('alien_dropout', [...glyphs(1), note('cthulhu_was_banished')])).toBe(false);
		// Not finished yet.
		expect(earned('alien_dropout', [note('the_investigators_survived')])).not.toBe(true);
	});

	it('One First Last Job: any ending, the early one in Sepulchre of the Sleeper included', () => {
		expect(earned('one_first_last_job', [note('halted_cthulhus_awakening')])).toBe(true);
		expect(earned('one_first_last_job', [note('cthulhu_was_driven_away')])).toBe(true);
	});

	it("Empty Handed: no Artifact, once back from R'lyeh", () => {
		const resolution = (scenario: string, id: string): CampaignLogEntry => ({
			key: scenario,
			section: RESERVED.scenarioResolution,
			args: [{ type: 'string', value: id }]
		});
		// Still in R'lyeh: no Artifact yet, but not back either.
		expect(earned('empty_handed', [resolution('the_apiary', 'R1')])).toBe(false);
		expect(earned('empty_handed', [resolution('sepulchre_of_the_sleeper', 'no_resolution')])).toBe(
			true
		);
		expect(earned('empty_handed', [resolution('the_doom_of_arkham_part_1', 'R1')])).toBe(true);
		// Defeating Cthulhu in the Sepulchre ends the campaign there, without going back.
		expect(earned('empty_handed', [resolution('sepulchre_of_the_sleeper', 'R1')])).toBe(false);
		expect(
			earned('empty_handed', [
				resolution('the_doom_of_arkham_part_2', 'R1'),
				{ key: 'artifacts_earned.shard', section: 'artifacts_earned', args: [] }
			])
		).toBe(false);
	});

	it("describes the way back from R'lyeh in the inspection", () => {
		const def = log.db.achievements.find((a) => a.id === 'empty_handed')!;
		expect(describeAchievementInference(def, log)[0]).toBe(
			'Any of the following: Sepulchre of the Sleeper ended with no resolution, The Doom of Arkham: Part I was played, The Doom of Arkham: Part II was played'
		);
	});
});
