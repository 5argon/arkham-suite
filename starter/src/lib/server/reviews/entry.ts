import { type Card, environment, type Product } from '@5argon/arkham-kohaku';
import type {
	CardThumb,
	EnvironmentDisplay,
	ReviewPerson,
	ReviewRowData,
	WrittenReviewPart
} from '@5argon/arkham-life-ui';

import { reviewerHref, reviewProductHref } from '$lib/review/paths';
import { contributor } from '$lib/starter-content';
import { environmentPointDetail, environmentPointDisplay } from '$lib/tool/environment-choices';
import { productToExploreRoute } from '$lib/utility/product';

import { squareCard } from '../card-users';
import { cardByCode, reviewableCards, reviewProducts } from './cards';
import type { CreditJson } from './files';

export const knownPoints = environment.currentEnvironmentVersions('9999-12-31');

function thumb(card: Card): CardThumb {
	return { code: card.code, name: card.name, cardClass: card.cardClass };
}

const people = new Map<string, ReviewPerson>();

export function personOf(credit: CreditJson): ReviewPerson {
	if (credit.by !== undefined) {
		const known = people.get(credit.by);
		if (known !== undefined) return known;
		const person = contributor(credit.by);
		if (person === undefined) throw new Error(`Review credits unknown contributor: ${credit.by}`);
		const result: ReviewPerson = {
			name: person.name,
			href: reviewerHref(person.slug),
			avatarCard: person.avatarCard && thumb(person.avatarCard),
			avatarUrl: person.avatarUrl
		};
		people.set(credit.by, result);
		return result;
	}
	const guest = credit.guest!;
	const avatarCard = guest.avatarCardCode && cardByCode.get(guest.avatarCardCode);
	return {
		name: guest.name,
		href: guest.url,
		avatarCard: avatarCard ? thumb(avatarCard) : undefined,
		avatarUrl: guest.avatarUrl
	};
}

function reviewProductPageHref(product: Product): string | undefined {
	return reviewProducts.includes(product) &&
		reviewableCards.some((card) => card.product === product)
		? reviewProductHref(productToExploreRoute(product))
		: undefined;
}

const displays = new Map<string, EnvironmentDisplay>();

export function environmentDisplay(id: string): EnvironmentDisplay {
	const known = displays.get(id);
	if (known !== undefined) return known;
	const point =
		knownPoints.find((p) => p.id === id) ??
		knownPoints.find((p) => p.id === environment.currentEnvironmentEvergreenId)!;
	const full = environmentPointDetail(point, reviewableCards, reviewProductPageHref);
	// Every point on a page sends its own roster, so each investigator carries only what their square,
	// card line and scan need.
	const roster = full.roster.map((card) => ({
		...squareCard(card),
		backImageCode: card.backImageCode,
		doubleSided: card.doubleSided
	}));
	const display = environmentPointDisplay(point, { ...full, roster });
	displays.set(id, display);
	return display;
}

export interface CardSubsection {
	/**
	 * The card it's about, whichever printing the heading linked.
	 */
	code: string;
	/**
	 * Where it is in the page of the review.
	 */
	anchor: string;
	/**
	 * What its heading says, when that's more than the name of the card.
	 */
	title?: string;
}

/**
 * What's said about a card, with what it takes to show it.
 */
export interface ReviewEntry extends ReviewRowData {
	/**
	 * A hand-written review, ready to show.
	 */
	parts?: WrittenReviewPart[];
	/**
	 * The parts of a hand-written review about one card each.
	 */
	subsections?: CardSubsection[];
	/**
	 * When it came out, for putting the newest first.
	 */
	date?: string;
	/**
	 * When the point in time it speaks about began, for putting the newest first.
	 */
	environmentDate?: string;
}

/**
 * Newest first: what's written here by the point in time it speaks about and then by when it came out,
 * everything else by when it came out.
 */
export function compareEntries(a: ReviewEntry, b: ReviewEntry): number {
	return (
		(b.environmentDate ?? '').localeCompare(a.environmentDate ?? '') ||
		(b.date ?? '').localeCompare(a.date ?? '')
	);
}

/**
 * What a list needs of an entry, without what it takes to show it.
 */
export function slimEntry(entry: ReviewEntry): ReviewRowData {
	const leaveOut = [
		'parts',
		'subsections',
		'date',
		'updatedLabel',
		'environmentDate',
		'originalUrl',
		'previewProductName'
	];
	// Fields left unset still cost their name on the page, hundreds of times on a reviewer's.
	return Object.fromEntries(
		Object.entries(entry).filter(([key, value]) => value !== undefined && !leaveOut.includes(key))
	) as ReviewRowData;
}
