import { describe, expect, it } from 'vitest';
import { cardByCode } from '$lib/card-data';
import {
	NO_CHOICES,
	choicesAsked,
	pickInvestigator,
	pickedInvestigator
} from './investigator-pick';

const pick = (code: string) => pickInvestigator(cardByCode(code)!);

describe('adding an investigator without a deck', () => {
	it('picks the original with its parallel, or the parallel as the original with parallel faces', () => {
		expect(pick('02005')).toEqual({
			code: '02005',
			parallel: '90046',
			front: 'original',
			back: 'original',
			choices: NO_CHOICES
		});
		expect(pick('90046')).toEqual({
			code: '02005',
			parallel: '90046',
			front: 'parallel',
			back: 'parallel',
			choices: NO_CHOICES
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

	it("asks the choices of the back it is built on, the parallel's when that is the back", () => {
		// Wendy Adams' own back asks nothing; her parallel back asks Blessed, Cursed or both.
		const wendy = pick('01005');
		expect(choicesAsked(wendy)).toEqual({ factions: [], options: [], deckSizes: [] });
		expect(choicesAsked({ ...wendy, back: 'parallel' }).options).toEqual([
			'blessed',
			'cursed',
			'both'
		]);
		// Mandy Thompson takes a class and a deck size.
		expect(choicesAsked(pick('06002'))).toMatchObject({ deckSizes: [30, 40, 50] });
		expect(choicesAsked(pick('06002')).factions).toHaveLength(1);
	});

	it('records one class as the class chosen, two as the first and second', () => {
		const mandy = { ...pick('06002'), choices: { ...NO_CHOICES, faction: 'seeker', deckSize: 40 } };
		expect(pickedInvestigator(mandy)).toMatchObject({
			factionSelected: 'seeker',
			faction1: null,
			deckSizeSelected: 40
		});
		const charlie = {
			...pick('09018'),
			choices: { ...NO_CHOICES, faction: 'guardian', faction2: 'mystic' }
		};
		expect(pickedInvestigator(charlie)).toMatchObject({
			factionSelected: null,
			faction1: 'guardian',
			faction2: 'mystic'
		});
		const wendy = {
			...pick('01005'),
			back: 'parallel' as const,
			choices: { ...NO_CHOICES, option: 'cursed' }
		};
		expect(pickedInvestigator(wendy)).toMatchObject({
			alternateBackCode: '90037',
			optionSelected: 'cursed'
		});
	});
});
