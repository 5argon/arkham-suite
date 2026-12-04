/** Product ownership: what a player owns decides which cards count on their profile. `null` owned
 *  products means everything that is out: a product announced ahead counts once it's named. */
import { productReleaseDate, type Product } from '@5argon/arkham-kohaku';

const RELEASE_DATES: Partial<Record<Product, string>> = productReleaseDate;

function today(): string {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	return `${now.getFullYear()}-${month}-${String(now.getDate()).padStart(2, '0')}`;
}

/** Whether a product is out on a day (`YYYY-MM-DD`). One without a date always is. */
export const isReleased = (product: Product, day: string = today()): boolean =>
	(RELEASE_DATES[product] ?? '') <= day;

export function isCardOwned(
	cardProduct: Product | undefined,
	ownedProducts: Product[] | null
): boolean {
	if (ownedProducts === null) return cardProduct === undefined || isReleased(cardProduct);
	return cardProduct !== undefined && ownedProducts.includes(cardProduct);
}
