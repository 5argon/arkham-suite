import { u as stringUtils } from '@5argon/arkham-string';
import { error } from '@sveltejs/kit';

import * as m from '$lib/paraglide/messages.js';
import { reviewProductHref } from '$lib/review/paths';
import { squareCard } from '$lib/server/card-users';
import {
	type ReviewPackCard,
	reviewCardCodes,
	reviewCardPage,
	reviewProductCards,
	reviewProducts,
	rewardReviewCards
} from '$lib/server/reviews';
import { productToExploreRoute } from '$lib/utility/product';
import { rewardRoute } from '$lib/utility/reward';

import type { EntryGenerator, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const page = reviewCardPage(params.code);
	if (page === undefined) error(404, 'Not found');
	const { product } = page.card;
	// A Reward card from outside the review products is only listed with the other Reward cards.
	const pack = reviewProducts.includes(product)
		? {
				href: reviewProductHref(productToExploreRoute(product)),
				name: stringUtils.productName(product),
				cards: reviewProductCards(product)
			}
		: {
				href: reviewProductHref(rewardRoute),
				name: m.common_reward_cards(),
				cards: rewardReviewCards()
			};
	const packCards: ReviewPackCard[] = pack.cards.map(({ card, code, counts }) => ({
		card: squareCard(card),
		code,
		counts
	}));
	return {
		...page,
		backName: page.card.name,
		backParent: { href: pack.href, name: pack.name },
		packCards
	};
};

export const entries: EntryGenerator = () => reviewCardCodes().map((code) => ({ code }));
