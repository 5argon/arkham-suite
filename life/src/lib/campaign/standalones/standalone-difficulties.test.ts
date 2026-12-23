import { describe, expect, it } from 'vitest';
import { playableAsSideStory, standaloneDifficulties } from './standalone-difficulties';

describe('where a standalone can be played', () => {
	it('as a side-story: every Scenario Pack but The Labyrinths of Lunacy, never a campaign scenario', () => {
		expect(playableAsSideStory('side', 'curse_of_the_rougarou')).toBe(true);
		expect(playableAsSideStory('side', 'the_labyrinths_of_lunacy')).toBe(false);
		expect(playableAsSideStory('notz', 'the_gathering')).toBe(false);
	});

	it("at its setup's difficulties in Standalone Mode, at any once side-stories count", () => {
		expect(standaloneDifficulties('side', 'curse_of_the_rougarou', false)).toEqual([
			'standard',
			'hard'
		]);
		expect(standaloneDifficulties('side', 'where_theres_smoke_theres_fire', false)).toEqual([
			'standard',
			'expert'
		]);
		expect(standaloneDifficulties('side', 'curse_of_the_rougarou', true)).toEqual([
			'easy',
			'standard',
			'hard',
			'expert'
		]);
	});

	it("The Labyrinths of Lunacy keeps its setup's difficulties with side-stories counted", () => {
		expect(standaloneDifficulties('side', 'the_labyrinths_of_lunacy', true)).toEqual([
			'standard',
			'hard'
		]);
	});

	it('keeps a difficulty it was played at, and any for a campaign scenario or one without a setup', () => {
		const played = { byDifficulty: { expert: 1 } };
		expect(standaloneDifficulties('side', 'the_labyrinths_of_lunacy', false, played)).toEqual([
			'standard',
			'hard',
			'expert'
		]);
		expect(standaloneDifficulties('notz', 'the_gathering', false)).toHaveLength(4);
		expect(standaloneDifficulties('side', 'fortune_and_folly_part_1', false)).toHaveLength(4);
	});
});
