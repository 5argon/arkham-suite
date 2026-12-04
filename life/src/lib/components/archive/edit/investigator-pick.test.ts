import { describe, expect, it } from 'vitest';
import { cardByCode } from '$lib/card-data';
import { pickInvestigator, pickedInvestigator } from './investigator-pick';

const pick = (code: string) => pickInvestigator(cardByCode(code)!);

describe('adding an investigator without a deck', () => {
	it('picks the original with its parallel, or the parallel as the original with parallel faces', () => {
		expect(pick('02005')).toEqual({
			code: '02005',
			parallel: '90046',
			front: 'original',
			back: 'original'
		});
		expect(pick('90046')).toEqual({
			code: '02005',
			parallel: '90046',
			front: 'parallel',
			back: 'parallel'
		});
		// A Revised Core printing still finds Roland Banks' parallel.
		expect(pick('01501').parallel).toBe('90024');
		expect(pick('06001').parallel).toBeNull();
	});

	it('records the parallel as an alternate face of the original investigator', () => {
		const mixed = { ...pick('02005'), front: 'parallel' as const };
		expect(pickedInvestigator(mixed)).toMatchObject({
			investigatorCode: '02005',
			alternateFrontCode: '90046',
			alternateBackCode: null
		});
		expect(pickedInvestigator(pick('06001'))).toMatchObject({
			investigatorCode: '06001',
			alternateFrontCode: null,
			alternateBackCode: null
		});
	});
});
