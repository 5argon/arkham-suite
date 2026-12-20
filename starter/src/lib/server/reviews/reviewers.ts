import type { Card } from '@5argon/arkham-kohaku';
import type { ReviewCountsData, ReviewPerson, ReviewRowData } from '@5argon/arkham-life-ui';

import { reviewCardHref } from '$lib/review/paths';
import { allContributors } from '$lib/starter-content';

import { cardByCode, slimOf } from './cards';
import { personOf, slimEntry } from './entry';
import { knownCards, previews, type SourceJson, sources, writtenByCard } from './files';
import { sourceEntry } from './source-entry';
import { writtenEntry } from './written-entry';

export interface ContributorReviewRow {
	entry: ReviewRowData;
	/**
	 * Goes to the card's page, for a review written for this site.
	 */
	href?: string;
	/**
	 * The card it speaks about.
	 */
	card?: Card;
}

/**
 * Everything by one person, newest first, as lines for searching through.
 */
export function reviewsBy(slug: string): ContributorReviewRow[] {
	const rows: { date: string; row: ContributorReviewRow }[] = [];
	for (const [code, reviews] of writtenByCard()) {
		for (const review of reviews) {
			if (review.by !== slug) continue;
			rows.push({
				date: review.date,
				row: {
					entry: slimEntry(writtenEntry(review)),
					card: slimOf(cardByCode.get(code)),
					href: reviewCardHref(code, review.id)
				}
			});
		}
	}
	const addSource = (source: SourceJson, preview: boolean) => {
		if (source.by !== slug) return;
		const { date } = source;
		const known = knownCards(source);
		if (known.length === 0) {
			rows.push({ date, row: { entry: slimEntry(sourceEntry(source, undefined, preview)) } });
		}
		for (const on of known) {
			rows.push({
				date,
				row: {
					entry: slimEntry(sourceEntry(source, on, preview)),
					card: slimOf(cardByCode.get(on.code))
				}
			});
		}
	};
	for (const source of sources) addSource(source, false);
	for (const source of previews) addSource(source, true);
	return rows.sort((a, b) => b.date.localeCompare(a.date)).map(({ row }) => row);
}

export interface ReviewerSummary {
	slug: string;
	person: ReviewPerson;
	/**
	 * How many reviews, however many cards each one speaks about.
	 */
	counts: ReviewCountsData;
}

/**
 * Everyone with a page of their reviews, whoever has the most first.
 */
export function reviewerSummaries(): ReviewerSummary[] {
	const summaries: ReviewerSummary[] = [];
	for (const { slug } of allContributors()) {
		const rows = reviewsBy(slug);
		if (rows.length === 0) continue;
		const count = (written: boolean) =>
			new Set(rows.filter((row) => written === (row.href !== undefined)).map((row) => row.entry.id))
				.size;
		summaries.push({
			slug,
			person: personOf({ by: slug }),
			counts: { written: count(true), external: count(false) }
		});
	}
	const total = ({ counts }: ReviewerSummary) => counts.written + counts.external;
	return summaries.sort(
		(a, b) => total(b) - total(a) || a.person.name.localeCompare(b.person.name)
	);
}
