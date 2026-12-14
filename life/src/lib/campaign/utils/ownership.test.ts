import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import { trackedCanonCards } from '$lib/campaign/decks/card-views';
import { isCardTracked, trackedProductList } from './ownership';

describe('product tracking', () => {
	it('of everything takes a product not out yet too', () => {
		expect(isCardTracked(Product.CoreSet, null)).toBe(true);
		expect(isCardTracked(Product.PowerOfTheDreamlands, null)).toBe(true);
	});

	it('of a product that is not out yet is up to the list', () => {
		const owned = (products: Product[]) =>
			trackedCanonCards(products, null).filter((c) => c.product === Product.PowerOfTheDreamlands);
		expect(owned([Product.CoreSet])).toEqual([]);
		expect(owned([Product.CoreSet, Product.PowerOfTheDreamlands])).toHaveLength(27);
	});

	it('tracks every product when nothing is unticked', () => {
		expect(trackedProductList([])).toBeNull();
	});

	it('tracks every product but the unticked ones, so a new one starts tracked', () => {
		const tracked = trackedProductList([Product.ReturnToTheNightOfTheZealot])!;
		expect(tracked).not.toContain(Product.ReturnToTheNightOfTheZealot);
		expect(tracked).toContain(Product.TheDunwichLegacyCampaignExpansion);
		expect(tracked).toContain(Product.PowerOfTheDreamlands);
		expect(tracked).toEqual(
			Object.values(Product).filter((p) => p !== Product.ReturnToTheNightOfTheZealot)
		);
	});

	it('takes the old Core Set with the Revised one, and never alone', () => {
		const off = trackedProductList([Product.RevisedCoreSet])!;
		expect(off).not.toContain(Product.RevisedCoreSet);
		expect(off).not.toContain(Product.CoreSet);
		expect(trackedProductList([Product.CoreSet])).toBeNull();
	});
});
