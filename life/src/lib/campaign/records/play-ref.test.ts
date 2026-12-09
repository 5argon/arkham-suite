import { describe, expect, it } from 'vitest';
import type { Play } from './play';
import { rankPlays } from './play-ref';

const play = (id: string, difficulty: string, value: number | null, date: number) =>
	({
		difficulty,
		value,
		rec: { campaignId: id, finishDate: date, investigators: ['01001'] }
	}) as unknown as Play & { value: number | null };

describe('ranking plays', () => {
	const plays = [
		play('a', 'standard', 3, 10),
		play('b', 'standard', 0, 40),
		play('c', 'standard', 0, 20),
		play('d', 'standard', 5, 30),
		play('e', 'standard', null, 5),
		play('f', 'hard', 2, 50),
		play('g', 'standard', 1, 60)
	];
	const score = (p: Play) => (p as Play & { value: number | null }).value;

	it('keeps the 3 fewest per difficulty, the earlier first on a tie, leaving out plays without a score', () => {
		const top = rankPlays(plays, score, { order: 'fewest' });
		expect(top.map((d) => [d.difficulty, d.plays.map((p) => [p.campaignId, p.score])])).toEqual([
			[
				'standard',
				[
					['c', 0],
					['b', 0],
					['g', 1]
				]
			],
			['hard', [['f', 2]]]
		]);
	});

	it('or the 3 most', () => {
		const top = rankPlays(plays, score, { order: 'most' });
		expect(top[0].plays.map((p) => p.campaignId)).toEqual(['d', 'a', 'g']);
	});
});
