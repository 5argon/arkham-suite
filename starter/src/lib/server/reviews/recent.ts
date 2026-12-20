import type { Card, Product } from '@5argon/arkham-kohaku';
import type { ReviewRowData } from '@5argon/arkham-life-ui';

import { reviewCardHref } from '$lib/review/paths';
import { recentListLimit } from '$lib/review/recent';
import { rewardRoute } from '$lib/utility/reward';

import { cardByCode, productsOfPage, rewardPageCodes, slimOf } from './cards';
import { slimEntry } from './entry';
import { knownCards, previews, type SourceJson, sources, writtenByCard } from './files';
import { sourceEntry, sourceId } from './source-entry';
import { writtenEntry } from './written-entry';

/**
 * Past this many cards, a recent review only says how many it covers.
 */
const recentCardLineLimit = 4;

export interface RecentReviewCard {
	code: string;
	products: Product[];
	/**
	 * Shown whichever environment is picked, like the Reward cards tile.
	 */
	reward: boolean;
	/**
	 * Only for what covers few enough cards to list them.
	 */
	card?: Card;
}

export interface RecentReviewRow {
	key: string;
	entry: ReviewRowData;
	/**
	 * Goes to the card's page, for a review written for this site.
	 */
	href?: string;
	cards: RecentReviewCard[];
}

/**
 * What a list of recent reviews is about: a product, or every Reward card.
 */
export type RecentReviewScope = Product | typeof rewardRoute;

function recentCards(codes: string[], scope: RecentReviewScope | undefined): RecentReviewCard[] {
	const inScope = codes.filter(
		(code) =>
			scope === undefined ||
			(scope === rewardRoute
				? rewardPageCodes.has(code)
				: productsOfPage.get(code)?.includes(scope))
	);
	return inScope.map((code) => ({
		code,
		products: productsOfPage.get(code) ?? [],
		reward: rewardPageCodes.has(code),
		card: inScope.length <= recentCardLineLimit ? slimOf(cardByCode.get(code)) : undefined
	}));
}

/**
 * Keeps what's among the latest of any product it covers, written here and elsewhere each counting by
 * themselves. Whichever products get picked later, what either list shows from them is in here: being
 * among the latest of them all means being among the latest of one.
 */
function amongLatestOfAnyProduct(rows: RecentReviewRow[]): RecentReviewRow[] {
	const seen = new Map<string, number>();
	return rows.filter((row) => {
		let keep = false;
		for (const product of new Set(row.cards.flatMap((card) => card.products))) {
			const key = `${row.href !== undefined}-${product}`;
			const count = seen.get(key) ?? 0;
			if (count < recentListLimit) keep = true;
			seen.set(key, count + 1);
		}
		return keep;
	});
}

/**
 * The latest written here and the latest elsewhere, which are listed apart.
 */
function latestOfEachKind(rows: RecentReviewRow[]): RecentReviewRow[] {
	const written = rows.filter((row) => row.href !== undefined).slice(0, recentListLimit);
	const external = rows.filter((row) => row.href === undefined).slice(0, recentListLimit);
	return rows.filter((row) => written.includes(row) || external.includes(row));
}

function writtenRows(
	scope: RecentReviewScope | undefined
): { date: string; row: RecentReviewRow }[] {
	const rows: { date: string; row: RecentReviewRow }[] = [];
	for (const [code, reviews] of writtenByCard()) {
		const cards = recentCards([code], scope);
		if (cards.length === 0) continue;
		for (const review of reviews) {
			rows.push({
				date: review.date,
				row: {
					key: `${code}-${review.id}`,
					entry: slimEntry(writtenEntry(review)),
					href: reviewCardHref(code, review.id),
					cards
				}
			});
		}
	}
	return rows;
}

/**
 * Every review written for this site, newest first.
 */
export function writtenReviewRows(): RecentReviewRow[] {
	return writtenRows(undefined)
		.sort((a, b) => b.date.localeCompare(a.date))
		.map(({ row }) => row);
}

/**
 * Everything said, newest first, written here or elsewhere, one row each however many cards it covers.
 * With a product or the Reward cards, only what speaks about those cards. Official posts stay on the
 * Preview Season pages.
 */
export function recentReviews(scope?: RecentReviewScope): RecentReviewRow[] {
	const rows = writtenRows(scope);
	const addSource = (source: SourceJson, preview: boolean) => {
		if (source.official) return;
		const known = knownCards(source);
		const cards = recentCards(
			known.map((on) => on.code),
			scope
		);
		if (cards.length === 0) return;
		rows.push({
			date: source.date,
			row: {
				key: `${source.date}-${sourceId(source.media, source.title)}`,
				// With one card it can open right where it talks about it.
				entry: slimEntry(sourceEntry(source, known.length === 1 ? known[0] : undefined, preview)),
				cards
			}
		});
	};
	for (const source of sources) addSource(source, false);
	for (const source of previews) addSource(source, true);
	const newest = rows.sort((a, b) => b.date.localeCompare(a.date)).map(({ row }) => row);
	return scope === undefined ? amongLatestOfAnyProduct(newest) : latestOfEachKind(newest);
}
