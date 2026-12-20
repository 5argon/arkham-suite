import { describe, expect, it } from 'vitest';

import { pickRandom } from './random';

describe('pickRandom', () => {
	it('never repeats the previous pick when there is another choice', () => {
		for (let i = 0; i < 50; i++) expect(pickRandom(['a', 'b'], 'b')).toBe('a');
	});

	it('repeats the only item and returns null for nothing', () => {
		expect(pickRandom(['a'], 'a')).toBe('a');
		expect(pickRandom([], null)).toBe(null);
	});
});
