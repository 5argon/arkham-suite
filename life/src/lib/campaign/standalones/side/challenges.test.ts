import { describe, expect, it } from 'vitest';
import { CHALLENGES, challengeResolutions } from './challenges';

/** Each challenge's winning and losing resolutions as the rules listed them by hand, the chip
 *  resolution first. */
const EXPECTED: Record<string, { win: string[]; loss: string[] }> = {
	read_or_die: { win: ['R1'], loss: ['R2', 'no_resolution'] },
	all_or_nothing: { win: ['R1'], loss: ['R2', 'no_resolution'] },
	bad_blood: { win: ['R1'], loss: ['R2', 'no_resolution'] },
	by_the_book: { win: ['R1', 'no_resolution'], loss: ['R2'] },
	red_tide_rising: {
		win: ['R1', 'no_resolution_resigned'],
		loss: ['R2', 'no_resolution_defeated']
	},
	laid_to_rest: { win: ['R1'], loss: ['R2', 'no_resolution_defeated'] },
	relics_of_the_past: { win: ['R1'], loss: ['no_resolution_defeated'] }
};

describe('challenge endings', () => {
	it('covers every challenge', () => {
		expect(CHALLENGES.map((c) => c.scenario).sort()).toEqual(Object.keys(EXPECTED).sort());
	});

	it("reads each challenge's win and loss resolutions from campaign-data", () => {
		for (const c of CHALLENGES)
			expect(
				{
					win: challengeResolutions(c.scenario, 'win'),
					loss: challengeResolutions(c.scenario, 'loss')
				},
				c.scenario
			).toEqual(EXPECTED[c.scenario]);
	});
});
