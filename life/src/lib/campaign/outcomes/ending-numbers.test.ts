import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { endingKinds } from './clear-status';
import { compareEndings, endingNumber, endingNumbers, shownKind } from './ending-numbers';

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
		for (const [key, n] of endingNumbers('notz')) expect(endingNumber('rtnotz', key), key).toBe(n);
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

describe('the order a profile lists endings in', () => {
	const endings = [...endingKinds(getCampaignLog('notz')!)].map(([key, kind]) => ({ key, kind }));
	const listed = (view: { campaign: boolean; best: boolean }) =>
		[...endings]
			.sort(compareEndings('notz', view))
			.map((e) => [e.key.replace('campaign_notes.', ''), shownKind(e.kind, view)]);

	it('is best kind first', () => {
		expect(listed({ campaign: true, best: true })).toEqual([
			['umordhoth_repelled', 'best'],
			['ritual_broken', 'win'],
			['lita_sacrificed', 'special'],
			['arkham_succumbed', 'loss']
		]);
	});

	it('keeps the wins in book order, all alike, with best endings hidden', () => {
		expect(listed({ campaign: true, best: false })).toEqual([
			['ritual_broken', 'win'],
			['umordhoth_repelled', 'win'],
			['lita_sacrificed', 'special'],
			['arkham_succumbed', 'loss']
		]);
	});

	it('is book order throughout with campaign outcomes hidden', () => {
		for (const best of [true, false])
			expect(listed({ campaign: false, best }).map(([key]) => key)).toEqual([
				'arkham_succumbed',
				'ritual_broken',
				'umordhoth_repelled',
				'lita_sacrificed'
			]);
	});
});
