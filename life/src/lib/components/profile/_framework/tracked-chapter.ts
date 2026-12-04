/** Which chapter's player cards an investigator's page counts, as the settings ask. */
import { Product } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { chapterOf } from '$lib/campaign/decks/product-groups';
import { isReleased } from '$lib/campaign/utils/ownership';
import type { CardSearch, RenderContext } from './widget-renderer';

/** The chapter an investigator's page counts cards of alone, or null for every chapter: a Chapter 1
 *  investigator's when `chapterOneCardsOnly`, a Chapter 2 investigator's when `chapterTwoCardsOnly`. */
export function trackedChapter(c: RenderContext): 1 | 2 | null {
	if (!c.investigator) return null;
	const product = cardByCode(c.investigator)?.product;
	if (product === undefined) return null;
	const chapter = chapterOf(product);
	const { chapterOneCardsOnly, chapterTwoCardsOnly } = c.payload.settings;
	return (chapter === 1 ? chapterOneCardsOnly : chapterTwoCardsOnly) ? chapter : null;
}

/** The products whose cards a page counts: those owned, on an investigator's page only those of their
 *  chapter when the settings ask. */
export function trackedProducts(c: RenderContext): Product[] | null {
	const owned = c.payload.settings.ownedProducts;
	const chapter = trackedChapter(c);
	if (chapter === null) return owned;
	return (owned ?? Object.values(Product).filter((p) => isReleased(p))).filter(
		(p) => chapterOf(p) === chapter
	);
}

/** A widget's card search, kept to the chapter the page counts. */
export function chapterSearch(search: CardSearch | null, c: RenderContext): CardSearch | null {
	const chapter = trackedChapter(c);
	if (!search || chapter === null) return search;
	const only = `ch == ${chapter}`;
	return { ...search, scope: search.scope ? `${search.scope} & ${only}` : only };
}
