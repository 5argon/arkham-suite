/** Tracked products: which products count on a profile. `null` tracked products means everything
 *  that is out: a product announced ahead counts once its release date comes. */
import { Product, productReleaseDate } from '@5argon/arkham-kohaku';

const RELEASE_DATES: Partial<Record<Product, string>> = productReleaseDate;

function today(): string {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	return `${now.getFullYear()}-${month}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Whether a product is out on a day (`YYYY-MM-DD`). One without a date always is. */
export const isReleased = (product: Product, day: string = today()): boolean =>
	(RELEASE_DATES[product] ?? '') <= day;

export function isCardTracked(
	cardProduct: Product | undefined,
	trackedProducts: Product[] | null
): boolean {
	if (trackedProducts === null) return cardProduct === undefined || isReleased(cardProduct);
	return cardProduct !== undefined && trackedProducts.includes(cardProduct);
}

/** The box a product is ticked under: the old Core Set has none of its own, every player card of it
 *  is in the Revised Core Set, so it goes with that one. */
export const tickedUnder = (p: Product): Product =>
	p === Product.CoreSet ? Product.RevisedCoreSet : p;

/** The products a profile tracks: every released one but those unticked, or `null` (everything that
 *  is out) when none is. A new release is tracked from its release date. */
export function trackedProductList(untracked: readonly Product[]): Product[] | null {
	const off = new Set<Product>(untracked.filter((p) => p !== Product.CoreSet));
	if (!off.size) return null;
	return Object.values(Product).filter((p) => isReleased(p) && !off.has(tickedUnder(p)));
}
