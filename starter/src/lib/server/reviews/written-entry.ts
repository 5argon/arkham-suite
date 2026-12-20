import type { EnvironmentDisplay, WrittenReviewPart } from '@5argon/arkham-life-ui';
import { markdownToTrustedHtml, splitTimingDiagrams } from '@5argon/arkham-life-ui/markdown';
import { u as stringUtils } from '@5argon/arkham-string';

import { createCardResolver } from '$lib/card-data';
import { reviewCardHref } from '$lib/review/paths';
import { toCore2026Code } from '$lib/starter-content';
import { dateLabel } from '$lib/utility/date-label';

import { expandRuleDirectives } from '../rules';
import { cardByCode, reviewableCodes } from './cards';
import {
	type CardSubsection,
	environmentDisplay,
	knownPoints,
	personOf,
	type ReviewEntry
} from './entry';
import { reviewedCode, type WrittenReview } from './files';

const previewDisplays = new Map<string, EnvironmentDisplay>();

/**
 * A point as a preview shows it: each slot of the products that began it marked with an asterisk,
 * since not every card of them had been seen.
 */
function previewEnvironmentDisplay(id: string): EnvironmentDisplay {
	const known = previewDisplays.get(id);
	if (known !== undefined) return known;
	const display = environmentDisplay(id);
	const defining = display.detail?.defining ?? [];
	const marked: EnvironmentDisplay = {
		...display,
		slots: display.slots?.map((slot, i) => {
			const product = display.detail?.slots[i]?.product;
			return slot !== null && product !== undefined && defining.includes(product)
				? `${slot}*`
				: slot;
		})
	};
	previewDisplays.set(id, marked);
	return marked;
}

const productListFormat = new Intl.ListFormat('en');

function plainTextOf(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&amp;', '&')
		.trim();
}

/**
 * Finds the parts of a review about a card, which are headings of any level with a link to that card
 * anywhere in them. Each heading comes out as the cards it links, to show instead of what the
 * markdown looked like, and any other words in it as plain text.
 */
export function compileCardSubsections(
	html: string,
	reviewId: string,
	cardHref: (code: string) => string | undefined = () => undefined
): { parts: WrittenReviewPart[]; subsections: CardSubsection[] } {
	const parts: WrittenReviewPart[] = [];
	const subsections: CardSubsection[] = [];
	const cardLink = /<(span|a) class="card-link[^"]*" data-card-code="(\w+)"[^>]*>.*?<\/\1>/gs;
	const addText = (text: string) => {
		for (const segment of splitTimingDiagrams(text)) {
			parts.push(
				segment.kind === 'html'
					? { kind: 'text', html: belowPageHeadings(segment.html) }
					: { kind: 'timing', timing: segment.timing }
			);
		}
	};
	let end = 0;
	// The page has its own title and sections, so what's written starts below those.
	const level = (written: number) => Math.max(written, 3) as 3 | 4 | 5 | 6;
	const belowPageHeadings = (text: string) => text.replace(/<(\/?)h[12]>/g, '<$1h3>');
	for (const heading of html.matchAll(/<h([1-6])>(.*?)<\/h\1>/gs)) {
		const inner = heading[2];
		const codes = [
			...new Set([...inner.matchAll(cardLink)].map((link) => toCore2026Code(link[2])))
		].filter((code) => cardByCode.has(code));
		if (codes.length === 0) continue;
		addText(html.slice(end, heading.index));
		end = heading.index + heading[0].length;
		const anchor = `${reviewId}-${codes[0]}`;
		const hasWords = /[\p{L}\p{N}]/u.test(plainTextOf(inner.replace(cardLink, '')));
		const title = hasWords ? plainTextOf(inner) : undefined;
		const hrefs = Object.fromEntries(
			codes.flatMap((code) => {
				const href = cardHref(code);
				return href === undefined ? [] : [[code, href]];
			})
		);
		parts.push({
			kind: 'cards',
			anchor,
			level: level(Number(heading[1])),
			codes,
			...(Object.keys(hrefs).length > 0 && { hrefs }),
			title
		});
		for (const code of codes) subsections.push({ code, anchor, title });
	}
	addText(html.slice(end));
	return { parts, subsections };
}

/**
 * Compiled once per review, since the lists and checks ask for the same review many times.
 */
const writtenEntries = new WeakMap<WrittenReview, ReviewEntry>();

export function writtenEntry(review: WrittenReview): ReviewEntry {
	let entry = writtenEntries.get(review);
	if (entry === undefined) {
		entry = compileWrittenEntry(review);
		writtenEntries.set(review, entry);
	}
	return entry;
}

export function compileWrittenEntry(review: WrittenReview): ReviewEntry {
	// A card mentioned goes to its own review page, except the card under review, which is already here.
	const cardHref = (code: string) => {
		const page = toCore2026Code(code);
		return reviewableCodes.has(code) && page !== reviewedCode.get(review)
			? reviewCardHref(page)
			: undefined;
	};
	const point = knownPoints.find((p) => p.id === review.environment);
	const preview = review.preview === true && point !== undefined;
	return {
		id: review.id,
		medium: 'text',
		person: personOf(review),
		environment: preview
			? previewEnvironmentDisplay(review.environment)
			: environmentDisplay(review.environment),
		date: review.date,
		dateLabel: dateLabel(review.date),
		updatedLabel: review.updated === undefined ? undefined : dateLabel(review.updated),
		environmentDate: point?.date,
		originalUrl: review.originalUrl,
		previewProductName: preview
			? productListFormat.format(point.rotatedIn.map((product) => stringUtils.productName(product)))
			: undefined,
		...compileCardSubsections(
			markdownToTrustedHtml(expandRuleDirectives(review.body), createCardResolver(), { cardHref }),
			review.id,
			cardHref
		)
	};
}
