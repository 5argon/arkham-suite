import {
	type Card,
	card as cardUtils,
	type Product,
	productChapterTwoInvestigatorExpansions,
	productCoreSetsChapterTwo,
	productDeckbuildingExpansions,
	productInvestigatorDeck
} from '@5argon/arkham-kohaku';

import { getAllCards } from '$lib/card-data';
import { toCore2026Code } from '$lib/starter-content';
import { isRewardCard } from '$lib/utility/reward';

import { slimCard } from '../card-users';

/**
 * Products with cards a review can talk about: what can be in the Current environment.
 */
export const reviewProducts: readonly Product[] = [
	...productCoreSetsChapterTwo,
	...productInvestigatorDeck,
	...productDeckbuildingExpansions,
	...productChapterTwoInvestigatorExpansions
];

const allCards = getAllCards();

export const cardByCode = new Map(allCards.map((card) => [card.code, card]));

export const slimOf = (card: Card | undefined) => card && slimCard(card);

/**
 * Cards of the review products, and every Reward card wherever it's from.
 */
export const reviewableCards = allCards.filter(
	(card) =>
		(cardUtils.playerCardsNonCampaignFilter(card) && reviewProducts.includes(card.product)) ||
		isRewardCard(card)
);

export const reviewableCodes = new Set(reviewableCards.map((card) => card.code));

/**
 * Cards with a page: one for each card, reprints sharing the one they reprint.
 */
export function reviewCardCodes(): string[] {
	return [...new Set(reviewableCards.map((card) => toCore2026Code(card.code)))];
}

/**
 * The products a card's page covers: its own, and those of whatever reprints it.
 */
export const productsOfPage = new Map<string, Product[]>();

for (const card of reviewableCards) {
	const code = toCore2026Code(card.code);
	const products = productsOfPage.get(code) ?? [];
	if (!products.includes(card.product)) products.push(card.product);
	productsOfPage.set(code, products);
}

export const rewardPageCodes = new Set(
	reviewableCards.filter(isRewardCard).map((card) => toCore2026Code(card.code))
);
