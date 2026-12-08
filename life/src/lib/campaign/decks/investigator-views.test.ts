import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import type { InvestigatorCareer } from '$lib/profile/profile-types';
import { trackedInvestigatorRoster } from './investigator-views';

const MARY = '07001';
const played = [{ code: MARY, decks: 2 } as InvestigatorCareer];
const inRoster = (tracked: Product[] | null) =>
	trackedInvestigatorRoster(tracked, null, played).find((r) => r.card.code === MARY);

describe('the investigator roster', () => {
	it('lists a tracked investigator with their decks', () => {
		expect(inRoster(null)?.decks).toBe(2);
		expect(inRoster([cardByCode(MARY)!.product])?.decks).toBe(2);
	});
	it('leaves out an untracked investigator even when played', () => {
		expect(inRoster([Product.TheDunwichLegacyInvestigatorExpansion])).toBeUndefined();
	});
});
