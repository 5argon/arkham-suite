import { describe, expect, it } from 'vitest';
import type { AchievementDef } from '@5argon/arkham-campaign-data';
import { needsUntrackedTier, trackedItems } from './achievement-aggregate';

const def = (rest: Partial<AchievementDef>): AchievementDef => ({
	id: 'a',
	type: 'binary',
	...rest
});

describe('needsUntrackedTier', () => {
	const expertise = def({ infer: { type: 'difficulty', is: 'expert' } });

	it('flags an Expert-only achievement when Expert is not tracked', () => {
		expect(needsUntrackedTier(expertise, ['standard', 'hard'])).toBe(true);
		expect(needsUntrackedTier(expertise, ['hard', 'expert'])).toBe(false);
	});

	it('flags nothing when every tier is tracked', () => {
		expect(needsUntrackedTier(expertise, [])).toBe(false);
	});

	it('leaves achievements without a difficulty alone', () => {
		expect(needsUntrackedTier(def({}), ['standard'])).toBe(false);
		expect(needsUntrackedTier(def({ infer: { type: 'log', key: 's.x' } }), ['standard'])).toBe(
			false
		);
	});

	it('reads the difficulty a manual achievement asks for (Season Two, Hard or Expert)', () => {
		const seasonTwo = def({
			impliedBy: {
				type: 'allOf',
				of: [
					{ type: 'difficulty', is: ['hard', 'expert'] },
					{ type: 'partySize', min: 4, max: 4 }
				]
			}
		});
		expect(needsUntrackedTier(seasonTwo, ['easy', 'standard'])).toBe(true);
		expect(needsUntrackedTier(seasonTwo, ['standard', 'hard'])).toBe(false);
	});

	it('reads difficulty inside allOf and anyOf', () => {
		const both = def({
			infer: {
				type: 'allOf',
				of: [
					{ type: 'difficulty', is: ['hard', 'expert'] },
					{ type: 'log', key: 's.x' }
				]
			}
		});
		expect(needsUntrackedTier(both, ['standard'])).toBe(true);
		expect(needsUntrackedTier(both, ['hard'])).toBe(false);
		const either = def({
			infer: {
				type: 'anyOf',
				of: [
					{ type: 'difficulty', is: 'expert' },
					{ type: 'log', key: 's.x' }
				]
			}
		});
		expect(needsUntrackedTier(either, ['standard'])).toBe(false);
	});

	it('keeps a list whose items need a play at each difficulty, without the untracked ones', () => {
		const eachTier = def({
			type: 'list',
			items: ['easy', 'standard', 'expert'],
			itemInfer: {
				easy: { type: 'difficulty', is: 'easy' },
				standard: { type: 'difficulty', is: 'standard' },
				expert: { type: 'difficulty', is: 'expert' }
			}
		});
		expect(needsUntrackedTier(eachTier, ['standard', 'hard'])).toBe(false);
		expect(trackedItems(eachTier, ['standard', 'hard'])).toEqual(['standard']);
		expect(trackedItems(eachTier, ['hard'])).toEqual([]);
		expect(trackedItems(eachTier, [])).toBeNull();
		expect(trackedItems(eachTier, ['easy', 'standard', 'expert'])).toBeNull();
	});
});
