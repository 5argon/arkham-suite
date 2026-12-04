import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import { ownedCanonCards } from '$lib/campaign/decks/card-views';
import { isCardOwned, isReleased } from './ownership';

describe('product ownership', () => {
	it('is out from its release date on', () => {
		expect(isReleased(Product.PowerOfTheDreamlands, '2027-02-18')).toBe(false);
		expect(isReleased(Product.PowerOfTheDreamlands, '2027-02-19')).toBe(true);
		expect(isReleased(Product.CoreSet, '2026-12-04')).toBe(true);
		// One without a date.
		expect(isReleased(Product.Promotional, '2026-12-04')).toBe(true);
	});

	it('of everything leaves out what is not out yet', () => {
		expect(isCardOwned(Product.CoreSet, null)).toBe(true);
		expect(isCardOwned(Product.PowerOfTheDreamlands, null)).toBe(
			isReleased(Product.PowerOfTheDreamlands)
		);
	});

	it('of a product that is not out yet is up to its owner', () => {
		const owned = (products: Product[]) =>
			ownedCanonCards(products, null).filter((c) => c.product === Product.PowerOfTheDreamlands);
		expect(owned([Product.CoreSet])).toEqual([]);
		expect(owned([Product.CoreSet, Product.PowerOfTheDreamlands])).toHaveLength(27);
	});
});
