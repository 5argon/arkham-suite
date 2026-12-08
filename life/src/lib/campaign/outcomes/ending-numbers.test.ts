import { describe, expect, it } from 'vitest';
import { endingNumber, endingNumbers } from './ending-numbers';

describe('ending numbers', () => {
	it('follow book order, not which ending is better', () => {
		// The Devourer Below: no resolution, then R1, R2 and R3.
		expect(
			[
				'campaign_notes.arkham_succumbed',
				'campaign_notes.ritual_broken',
				'campaign_notes.umordhoth_repelled',
				'campaign_notes.lita_sacrificed'
			].map((key) => endingNumber('notz', key))
		).toEqual([1, 2, 3, 4]);
	});

	it("give a Return-to box its original's numbers", () => {
		for (const [key, n] of endingNumbers('notz'))
			expect(endingNumber('rtnotz', key), key).toBe(n);
	});

	it('number every ending once, from 1 with no gaps', () => {
		for (const code of ['dwl', 'ptc', 'tskc', 'fhv', 'cob']) {
			const numbers = [...endingNumbers(code).values()].sort((a, b) => a - b);
			expect(numbers, code).toEqual(numbers.map((_, i) => i + 1));
		}
	});

	it('knows nothing of a key that is no ending', () => {
		expect(endingNumber('notz', 'campaign_notes.house_burned')).toBeNull();
	});
});
