/**
 * Everything said about a card, only loaded on the server so no browser downloads it all: each page
 * gets only what it shows.
 *
 * Hand-written reviews live in a folder per card. Sources, which are videos and articles made
 * elsewhere, can talk about any number of cards, so each lists its cards.
 *
 * What's wrong with the content is found by `problems.ts`, which only the tests use.
 */
export { reviewCardPage } from './card-page';
export { reviewCardCodes, reviewProducts } from './cards';
export { previewSeasonGroups, previewSeasonSummaries } from './preview-season';
export {
	campaignReviews,
	type ReviewLink,
	reviewLinkOf,
	type ReviewPackCard,
	reviewProductCards,
	reviewProductSummaries,
	rewardReviewCards,
	type RewardReviewSummary,
	rewardReviewSummary
} from './products';
export { type RecentReviewRow, recentReviews, writtenReviewRows } from './recent';
export { type ContributorReviewRow, reviewerSummaries, reviewsBy } from './reviewers';
export { reviewLastModified, reviewSitemapPaths } from './sitemap';
