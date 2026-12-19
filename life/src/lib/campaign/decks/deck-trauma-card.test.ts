import { describe, expect, it } from 'vitest';
import { investigatorsLeft } from './deck-trauma-card';

const DANIELA = '08001';
const DANIELA_2026 = '12001';
const MIGUEL = '60551';
const deck = (investigatorCode: string, trauma?: object) => ({
	investigator: { investigatorCode },
	...(trauma ? { trauma } : {})
});

describe('the investigators a play ended with', () => {
	it('are those of its decks, a card remade in Chapter 2 apart', () => {
		expect(investigatorsLeft([deck(DANIELA_2026), deck(MIGUEL)])).toEqual(
			new Set([DANIELA_2026, MIGUEL])
		);
		expect(investigatorsLeft([deck(DANIELA)])).toEqual(new Set([DANIELA]));
	});

	it('leave out one killed, driven insane or devoured, by record or by trauma at their limit', () => {
		expect(
			investigatorsLeft([deck(MIGUEL, { end: 'killed' }), deck(DANIELA, { mental: 1 })])
		).toEqual(new Set([DANIELA]));
		expect(investigatorsLeft([deck(MIGUEL, { physical: 20 })])).toEqual(new Set());
		// Killed with one deck, they can still end the play with another.
		expect(investigatorsLeft([deck(MIGUEL, { end: 'insane' }), deck(MIGUEL)])).toEqual(
			new Set([MIGUEL])
		);
	});

	it('are unknown without decks', () => {
		expect(investigatorsLeft([])).toBeUndefined();
	});
});
