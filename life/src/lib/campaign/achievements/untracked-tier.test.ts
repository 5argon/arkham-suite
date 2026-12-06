import { describe, expect, it } from 'vitest';
import type { AchievementDef } from '@5argon/arkham-campaign-data';
import { needsUntrackedTier } from './achievement-aggregate';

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

	it('flags a list whose items need a play at each difficulty', () => {
		const eachTier = def({
			type: 'list',
			items: ['easy', 'expert'],
			itemInfer: {
				easy: { type: 'difficulty', is: 'easy' },
				expert: { type: 'difficulty', is: 'expert' }
			}
		});
		expect(needsUntrackedTier(eachTier, ['standard', 'hard'])).toBe(true);
		expect(needsUntrackedTier(eachTier, ['easy', 'expert'])).toBe(false);
	});
});
