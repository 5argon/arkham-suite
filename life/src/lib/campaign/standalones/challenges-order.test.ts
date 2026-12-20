import { describe, expect, it } from 'vitest';
import { standaloneTiles } from '../outcomes/standalone-overview';

describe('challenge scenarios', () => {
	it("are listed in the Parallel numbering, Chapter 2's apart", () => {
		const of = (group: string) =>
			standaloneTiles([], null)
				.filter((t) => t.group === group)
				.map((t) => t.scenario);
		expect(of('challengeTwo')).toEqual(['where_theres_smoke_theres_fire']);
		const challenges = of('challengeOne');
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
