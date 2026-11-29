/** Product ownership: what a player owns decides which cards count on their profile. `null` owned
 *  products means everything is owned. */
import type { Product } from '@5argon/arkham-kohaku';

export function isCardOwned(
	cardProduct: Product | undefined,
	ownedProducts: Product[] | null
): boolean {
	if (ownedProducts === null) return true;
	return cardProduct !== undefined && ownedProducts.includes(cardProduct);
}
