import { u as stringUtils } from '@5argon/arkham-string';
import { error } from '@sveltejs/kit';

import { chapterOneProductHref } from '$lib/review/paths';
import { squareCard } from '$lib/server/card-users';
import {
	chapterOneCardCodes,
	chapterOneCardPage,
	chapterOneProductCards
} from '$lib/server/chapter-one-reviews';
import type { ReviewPackCard } from '$lib/server/reviews';
import { productToExploreRoute } from '$lib/utility/product';

import type { EntryGenerator, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params }) => {
	const page = chapterOneCardPage(params.code);
	if (page === undefined) error(404, 'Not found');
	const { product } = page.card;
	const packCards: ReviewPackCard[] = chapterOneProductCards(product).map(({ card, counts }) => ({
		card: squareCard(card),
		code: card.code,
		counts
	}));
	return {
		...page,
		backName: page.card.name,
		backParent: {
			href: chapterOneProductHref(productToExploreRoute(product)),
			name: stringUtils.productName(product)
		},
		packCards
	};
};

export const entries: EntryGenerator = () => chapterOneCardCodes().map((code) => ({ code }));
