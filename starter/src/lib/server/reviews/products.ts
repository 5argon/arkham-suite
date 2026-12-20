import { Campaign as CampaignEnum, type Card, type Product, sorter } from '@5argon/arkham-kohaku';
import type { ReviewCountsData, ReviewRowData } from '@5argon/arkham-life-ui';

import { reviewCardHref } from '$lib/review/paths';
import { toCore2026Code } from '$lib/starter-content';
import { rewardCards } from '$lib/utility/reward';

import { countsOf, totalCountsOf } from './by-card';
import { reviewableCards, reviewableCodes, reviewProducts } from './cards';
import { slimEntry } from './entry';
import { sources } from './files';
import { sourceEntry } from './source-entry';

/**
 * What speaks about a campaign, newest first.
 */
export function campaignReviews(campaign: CampaignEnum): ReviewRowData[] {
	return sources
		.filter((source) => source.campaigns?.includes(campaign))
		.map((source) => ({
			...slimEntry(sourceEntry(source, undefined, false)),
			environment: undefined
		}));
}

/**
 * Products that have cards to show, with how much there is to see in each.
 */
export function reviewProductSummaries(): { product: Product; counts: ReviewCountsData }[] {
	return reviewProducts.flatMap((product) => {
		const cards = reviewableCards.filter((card) => card.product === product);
		if (cards.length === 0) return [];
		return [{ product, counts: totalCountsOf(cards) }];
	});
}

export interface RewardReviewSummary {
	counts: ReviewCountsData;
}

/**
 * How much there is to see over every Reward card, absent while there are none.
 */
export function rewardReviewSummary(): RewardReviewSummary | undefined {
	const cards = rewardCards(reviewableCards);
	if (cards.length === 0) return undefined;
	return { counts: totalCountsOf(cards) };
}

export interface ReviewProductCard {
	card: Card;
	/**
	 * Its page: a reprint shares the page of the card it reprints.
	 */
	code: string;
	counts: ReviewCountsData;
}

/**
 * A card to go to from the page of another card of its pack.
 */
export interface ReviewPackCard {
	/**
	 * Only what its square and the card line shown when hovering it need.
	 */
	card: Card;
	/**
	 * Its page: a reprint shares the page of the card it reprints.
	 */
	code: string;
	counts: ReviewCountsData;
}

export interface ReviewLink {
	href: string;
	counts: ReviewCountsData;
}

/**
 * The review page of a card, a reprint going to the page of the card it reprints. Absent for a card
 * without one.
 */
export function reviewLinkOf(code: string): ReviewLink | undefined {
	const page = toCore2026Code(code);
	if (!reviewableCodes.has(page)) return undefined;
	return { href: reviewCardHref(page), counts: countsOf(page) };
}

export function reviewProductCards(product: Product): ReviewProductCard[] {
	return reviewableCards
		.filter((card) => card.product === product)
		.sort((a, b) => sorter('position', a, b))
		.map(reviewProductCard);
}

/**
 * Every Reward card, in the order their products came out.
 */
export function rewardReviewCards(): ReviewProductCard[] {
	return rewardCards(reviewableCards).map(reviewProductCard);
}

function reviewProductCard(card: Card): ReviewProductCard {
	const code = toCore2026Code(card.code);
	return { card, code, counts: countsOf(code) };
}
