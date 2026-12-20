import { describe, expect, it } from 'vitest';
import { standaloneSetup } from '@5argon/arkham-campaign-data';
import {
	createStandalone,
	settleStandaloneDifficulties,
	updateRecordGeneral
} from '$lib/database/document';
import { databaseWithPlayer } from '$lib/database/test-database';
import {
	bagOf,
	hasStandaloneInstructions,
	pickEntries,
	playedWithInstructions,
	sameBag,
	standaloneBags,
	standaloneChoiceViews,
	standalonePicks,
	standaloneScoreViews,
	standaloneScores,
	withInstructionsPlayed,
	withStandaloneScore
} from './standalone-setup';

describe('Standalone Mode Instructions', () => {
	it("adds a picked option's tokens to the bag", () => {
		const setup = standaloneSetup('tdc', 'the_drowned_quarter')!;
		const base = standaloneBags(setup, {}).standard;
		const east = standaloneBags(setup, { expedition: 'east' }).standard;
		expect(east.tablet ?? 0).toBe((base.tablet ?? 0) + 2);
		expect(east.elder_thing).toBe(base.elder_thing + 1);
		expect(standaloneBags(setup, { expedition: 'west' }).standard.cultist).toBe(1);
	});

	it("plays a version with its own bag in place of the instructions' one", () => {
		const setup = standaloneSetup('tdc', 'the_western_wall')!;
		const v1 = standaloneBags(setup, {}).standard;
		const v2 = standaloneBags(setup, { version: 'v2' }).standard;
		expect(v1.cultist).toBe(1);
		expect(v2.cultist ?? 0).toBe(0);
		expect(v2.tablet).toBe(3);
	});

	it("adds to every difficulty's bag where they add to the starting bag", () => {
		const setup = standaloneSetup('eoe', 'the_heart_of_madness_part_1')!;
		expect(setup.difficulties).toEqual(['easy', 'standard', 'hard', 'expert']);
		for (const bag of Object.values(standaloneBags(setup, {})))
			expect(bag.elder_thing).toBeGreaterThanOrEqual(2);
	});

	it('words its choices as printed, a number as a counter', () => {
		const [token] = standaloneChoiceViews('ptc', 'the_last_king');
		expect(token.choice.random).toBe(true);
		expect(token.def.control).toBe('radio');
		expect(token.def.options.map((o) => o.value)).toEqual(['cultist', 'tablet', 'elder_thing']);
		const [fury] = standaloneChoiceViews('tfa', 'the_depths_of_yoth');
		expect([fury.def.control, fury.def.min]).toEqual(['counter', 0]);
		expect(fury.notes).toHaveLength(4);
	});

	it('names what unwinnable ones count a play by', () => {
		const { goal, scores } = standaloneScoreViews('fhv', 'the_twisted_hollow');
		expect(goal).toContain('darkness level and your clue total');
		expect(scores.map((s) => s.id)).toEqual(['darkness_level', 'clues']);
	});

	it('are printed for most scenarios, and for Return to ones through the base guide', () => {
		expect(hasStandaloneInstructions('tfa', 'the_depths_of_yoth')).toBe(true);
		expect(hasStandaloneInstructions('rttfa', 'return_to_the_depths_of_yoth')).toBe(true);
		expect(hasStandaloneInstructions('tfa', 'the_untamed_wilds')).toBe(false);
		expect(hasStandaloneInstructions('eoe', 'to_the_forbidden_peaks')).toBe(false);
	});
});

describe('a standalone archive', () => {
	it('keeps its picks and scores apart from everything else', () => {
		const logs = [
			...pickEntries({ seals: 'nightmarish', version: '' }),
			...withStandaloneScore([], 'depth_level', 4)
		];
		expect(standalonePicks(logs)).toEqual({ seals: 'nightmarish' });
		expect(standaloneScores(logs)).toEqual({ depth_level: 4 });
		expect(standaloneScores(withStandaloneScore(logs, 'depth_level', null))).toEqual({});
	});

	it('reads a recorded bag, a token at 0 the same as one left out', () => {
		const entries = [
			{ section: '__chaos_bag', key: 'skull', args: [{ type: 'number' as const, value: '2' }] },
			{ section: '__chaos_bag', key: 'frost', args: [{ type: 'number' as const, value: '0' }] }
		];
		expect(sameBag(bagOf(entries), { skull: 2 })).toBe(true);
		expect(sameBag(bagOf(entries), { skull: 3 })).toBe(false);
	});

	it("is played at its instructions' only difficulty, even one saved before they were known", () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const yoth = createStandalone(doc, {
			source: 'campaign',
			campaignCode: 'tfa',
			scenario: 'the_depths_of_yoth',
			title: 'Yoth'
		});
		const peaks = createStandalone(doc, {
			source: 'campaign',
			campaignCode: 'eoe',
			scenario: 'the_heart_of_madness_part_1',
			title: 'Madness'
		});
		updateRecordGeneral(doc, yoth.id, { difficulty: 'hard' });
		updateRecordGeneral(doc, peaks.id, { difficulty: 'hard' });
		expect(settleStandaloneDifficulties(doc)).toBe(true);
		expect(doc.standalones.map((s) => s.difficulty)).toEqual(['standard', 'hard']);
		expect(settleStandaloneDifficulties(doc)).toBe(false);
	});

	it('played without its instructions, keeps any difficulty and drops their picks and scores', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const yoth = createStandalone(doc, {
			source: 'campaign',
			campaignCode: 'tfa',
			scenario: 'the_depths_of_yoth',
			title: 'Yoth'
		});
		const followed = [
			...pickEntries({ yigs_fury: '10' }),
			...withStandaloneScore([], 'depth_level', 4)
		];
		const without = withInstructionsPlayed(followed, 'the_depths_of_yoth', false);
		expect(playedWithInstructions(without)).toBe(false);
		expect(standalonePicks(without)).toEqual({});
		expect(standaloneScores(without)).toEqual({});
		expect(
			playedWithInstructions(withInstructionsPlayed(without, 'the_depths_of_yoth', true))
		).toBe(true);

		yoth.logs = without;
		updateRecordGeneral(doc, yoth.id, { difficulty: 'hard' });
		expect(settleStandaloneDifficulties(doc)).toBe(false);
		expect(yoth.difficulty).toBe('hard');
		yoth.logs = [];
		expect(settleStandaloneDifficulties(doc)).toBe(true);
		expect(yoth.difficulty).toBe('standard');
	});
});
