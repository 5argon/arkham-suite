/** Tracked products: which products count on a profile. `null` tracked products means every product,
 *  one not out yet too: arkham.build already plays with its cards. */
import { Product } from '@5argon/arkham-kohaku';

export function isCardTracked(
	cardProduct: Product | undefined,
	trackedProducts: Product[] | null
): boolean {
	if (trackedProducts === null) return true;
	return cardProduct !== undefined && trackedProducts.includes(cardProduct);
}

/** The box a product is ticked under: the old Core Set has none of its own, every player card of it
 *  is in the Revised Core Set, so it goes with that one. */
export const tickedUnder = (p: Product): Product =>
	p === Product.CoreSet ? Product.RevisedCoreSet : p;

/** The products a profile tracks: every one but those unticked, or `null` (every product) when none is.
 *  A new product is tracked from the start. */
export function trackedProductList(untracked: readonly Product[]): Product[] | null {
	const off = new Set<Product>(untracked.filter((p) => p !== Product.CoreSet));
	if (!off.size) return null;
	return Object.values(Product).filter((p) => !off.has(tickedUnder(p)));
}
