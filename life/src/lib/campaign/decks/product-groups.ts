/** Products as the usage widgets group them: by chapter, in release order, with the one-investigator
 *  decks of each chapter as one group and the Return-to boxes as another. Reward cards leave their
 *  products for a group of their own. */
import {
	Product,
	productChapterTwo,
	productInvestigatorDeck,
	productInvestigatorStarterDeck,
	productOrdering,
	productReturnTo
} from '@5argon/arkham-kohaku';
import { u as stringUtils } from '@5argon/arkham-string';
import * as m from '$lib/paraglide/messages.js';

/** The game's two chapters; Chapter 2 starts with the 2026 Core Set. */
export type Chapter = 1 | 2;

/** The five Investigator Starter Decks, one investigator each, as one product group. */
export const STARTER_DECKS_GROUP = 'starterDecks';
/** The Investigator Decks after the 2026 Core Set, as one product group. */
export const INVESTIGATOR_DECKS_GROUP = 'investigatorDecks';
/** The Return-to boxes, a few upgraded player cards each, as one product group. */
export const RETURN_TO_GROUP = 'returnTo';
/** The campaign reward cards (rule 1.129), out of the products they come in, last in a chapter. */
export const REWARD_CARDS_GROUP = 'rewardCards';

/** A product's group: the product itself, or the group of decks it is one of. */
export function productGroupOf(product: Product): string {
	if (productInvestigatorStarterDeck.includes(product)) return STARTER_DECKS_GROUP;
	if (productInvestigatorDeck.includes(product)) return INVESTIGATOR_DECKS_GROUP;
	if (productReturnTo.includes(product)) return RETURN_TO_GROUP;
	return product;
}

/** Whether a product group is a single product (with an icon of its own). */
export const isSingleProduct = (group: string): boolean =>
	group !== STARTER_DECKS_GROUP &&
	group !== INVESTIGATOR_DECKS_GROUP &&
	group !== RETURN_TO_GROUP &&
	group !== REWARD_CARDS_GROUP;

/** A group of one-investigator decks, each of a different class. */
export const isDeckGroup = (group: string): boolean =>
	group === STARTER_DECKS_GROUP || group === INVESTIGATOR_DECKS_GROUP;

export const chapterOf = (product: Product): Chapter =>
	productChapterTwo.includes(product) ? 2 : 1;

export const chapterLabel = (chapter: Chapter): string =>
	chapter === 2 ? m.shared_chapter_two() : m.shared_chapter_one();

/** A product's place in release order; past the end for one missing from it. */
export function productRank(product: Product): number {
	const i = productOrdering.indexOf(product);
	return i < 0 ? productOrdering.length : i;
}

/** A product group's place in release order: a group of decks sits at its first deck, the
 *  Return-to boxes after the last cycle, just before the starter decks, and the reward cards last. */
export function productGroupRank(group: string): number {
	if (group === STARTER_DECKS_GROUP) return productRank(productInvestigatorStarterDeck[0]);
	if (group === RETURN_TO_GROUP) return productRank(productInvestigatorStarterDeck[0]) - 0.5;
	if (group === REWARD_CARDS_GROUP) return productOrdering.length + 1;
	if (group === INVESTIGATOR_DECKS_GROUP) return productRank(productInvestigatorDeck[0]);
	return productRank(group as Product);
}

/** A product group's name. */
export function productGroupLabel(group: string): string {
	if (group === STARTER_DECKS_GROUP) return m.shared_group_starter_decks();
	if (group === INVESTIGATOR_DECKS_GROUP) return m.shared_group_investigator_decks();
	if (group === RETURN_TO_GROUP) return m.shared_group_return_to();
	if (group === REWARD_CARDS_GROUP) return m.shared_group_reward_cards();
	if (group === Product.ParallelInvestigators) return m.shared_group_parallel_investigators();
	return stringUtils.productName(group as Product, true);
}
