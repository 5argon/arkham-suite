import { describe, expect, it } from 'vitest';
import { impliedEnd, withImpliedEnd } from './deck-trauma';

describe('the end trauma implies', () => {
	it('kills at their health, else maddens at their sanity, as ArkhamCards does', () => {
		expect(impliedEnd({ physical: 9 }, 9, 5)).toBe('killed');
		expect(impliedEnd({ mental: 5 }, 9, 5)).toBe('insane');
		expect(impliedEnd({ physical: 9, mental: 5 }, 9, 5)).toBe('killed');
		expect(impliedEnd({ physical: 8, mental: 4 }, 9, 5)).toBeUndefined();
		// Without their stats, nothing is implied.
		expect(impliedEnd({ physical: 20 }, null, null)).toBeUndefined();
	});

	it('gives way to an end recorded, which lowering trauma never undoes', () => {
		expect(withImpliedEnd({ physical: 9 }, 9, 5)).toEqual({
			physical: 9,
			end: 'killed',
			limitReached: true
		});
		// Reaching both limits: killed, and counted as driven insane too.
		expect(withImpliedEnd({ physical: 9, mental: 5 }, 9, 5)).toEqual({
			physical: 9,
			mental: 5,
			end: 'killed',
			limitReached: true,
			bothLimits: true
		});
		// A recorded end is not the limit's, even when trauma reaches it too.
		expect(withImpliedEnd({ physical: 9, end: 'killed' }, 9, 5).limitReached).toBeUndefined();
		expect(withImpliedEnd({ physical: 9, end: 'devoured' }, 9, 5).end).toBe('devoured');
		expect(withImpliedEnd({ physical: 1, end: 'killed' }, 9, 5).end).toBe('killed');
		expect(withImpliedEnd({ physical: 8 }, 9, 5)).toEqual({ physical: 8 });
	});
});
