import { describe, expect, it } from 'vitest';
import { scenarioName } from './campaign-log-source';

describe('scenarioName', () => {
	it("takes the log's own name", () => {
		expect(scenarioName('rtnotz', 'return_to_the_gathering')).toBe('Return to The Gathering');
		expect(scenarioName('notz', 'the_gathering')).toBe('The Gathering');
	});

	it('names a Return To scenario the log does not list after its original', () => {
		// The original campaign names only its own scenarios.
		expect(scenarioName('notz', 'return_to_the_midnight_masks')).toBe(
			'Return to The Midnight Masks'
		);
		// Return to The Path to Carcosa keeps the original ids from Echoes of the Past on.
		expect(scenarioName('rtptc', 'return_to_the_pallid_mask')).toBe('Return to The Pallid Mask');
	});

	it('passes an unknown id through', () => {
		expect(scenarioName('notz', 'no_such_scenario')).toBe('no_such_scenario');
	});
});
