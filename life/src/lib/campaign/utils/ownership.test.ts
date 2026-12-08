import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import { trackedCanonCards } from '$lib/campaign/decks/card-views';
import { isCardTracked, isReleased, trackedProductList } from './ownership';

describe('product tracking', () => {
	it('is out from its release date on', () => {
		expect(isReleased(Product.PowerOfTheDreamlands, '2027-02-18')).toBe(false);
		expect(isReleased(Product.PowerOfTheDreamlands, '2027-02-19')).toBe(true);
		expect(isReleased(Product.CoreSet, '2026-12-04')).toBe(true);
		// One without a date.
		expect(isReleased(Product.Promotional, '2026-12-04')).toBe(true);
	});

	it('of everything leaves out what is not out yet', () => {
		expect(isCardTracked(Product.CoreSet, null)).toBe(true);
		expect(isCardTracked(Product.PowerOfTheDreamlands, null)).toBe(
			isReleased(Product.PowerOfTheDreamlands)
		);
	});

	it('of a product that is not out yet is up to the list', () => {
		const owned = (products: Product[]) =>
			trackedCanonCards(products, null).filter((c) => c.product === Product.PowerOfTheDreamlands);
		expect(owned([Product.CoreSet])).toEqual([]);
		expect(owned([Product.CoreSet, Product.PowerOfTheDreamlands])).toHaveLength(27);
	});

	it('tracks everything that is out when nothing is unticked', () => {
		expect(trackedProductList([])).toBeNull();
	});

	it('tracks every released product but the unticked ones, so a new release starts tracked', () => {
		const tracked = trackedProductList([Product.ReturnToTheNightOfTheZealot])!;
		expect(tracked).not.toContain(Product.ReturnToTheNightOfTheZealot);
		expect(tracked).toContain(Product.TheDunwichLegacyCampaignExpansion);
		const released = Object.values(Product).filter((p) => isReleased(p));
		expect(tracked).toEqual(released.filter((p) => p !== Product.ReturnToTheNightOfTheZealot));
	});

	it('takes the old Core Set with the Revised one, and never alone', () => {
		const off = trackedProductList([Product.RevisedCoreSet])!;
		expect(off).not.toContain(Product.RevisedCoreSet);
		expect(off).not.toContain(Product.CoreSet);
		expect(trackedProductList([Product.CoreSet])).toBeNull();
	});
});
