import {
	previewSeasonProductHref,
	reviewCardHref,
	reviewerHref,
	reviewProductHref
} from '$lib/review/paths';
import { productToExploreRoute } from '$lib/utility/product';
import { rewardRoute } from '$lib/utility/reward';

import { entriesByCard, insightsByCard } from './by-card';
import { reviewCardCodes } from './cards';
import { previewSeasonSummaries } from './preview-season';
import { reviewProductSummaries, rewardReviewSummary } from './products';
import { reviewerSummaries } from './reviewers';

/**
 * When the newest review written here came out, for a page that has one. Only those change in a way
 * worth a search engine coming back for.
 */
export function reviewLastModified(path: string): string | undefined {
	const code = /^\/review\/card\/(\w+)$/.exec(path)?.[1];
	const written = (entriesByCard.get(code ?? '') ?? []).filter(
		(entry) => entry.parts !== undefined
	);
	return written
		.map((entry) => entry.date ?? '')
		.sort()
		.at(-1);
}

/**
 * Pages worth a search engine's time: cards with something to see, and the people who said it.
 */
export function reviewSitemapPaths(): string[] {
	const withContent = reviewCardCodes().filter(
		(code) => entriesByCard.has(code) || insightsByCard.has(code)
	);
	return [
		'/review',
		'/review/preview-season',
		...previewSeasonSummaries().map(({ product }) =>
			previewSeasonProductHref(productToExploreRoute(product))
		),
		...withContent.map((code) => reviewCardHref(code)),
		'/review/reviewers',
		...reviewProductSummaries().map(({ product }) =>
			reviewProductHref(productToExploreRoute(product))
		),
		...(rewardReviewSummary() === undefined ? [] : [reviewProductHref(rewardRoute)]),
		...reviewerSummaries().map(({ slug }) => reviewerHref(slug))
	];
}
