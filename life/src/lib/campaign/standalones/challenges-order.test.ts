import { describe, expect, it } from 'vitest';
import { standaloneTiles } from '../outcomes/standalone-overview';

describe('challenge scenarios', () => {
	it('are listed in the Parallel numbering', () => {
		const challenges = standaloneTiles([], null)
			.filter((t) => t.group === 'challenge')
			.map((t) => t.scenario);
		expect(challenges).toEqual([
			'read_or_die',
			'all_or_nothing',
			'bad_blood',
			'by_the_book',
			'red_tide_rising',
			'laid_to_rest',
			'relics_of_the_past',
			'enthralling_encore'
		]);
	});
});
