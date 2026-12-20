import { type Card, service } from '@5argon/arkham-kohaku';
import type { CardTextHtml } from '@5argon/arkham-life-ui';
import { u as stringUtils } from '@5argon/arkham-string';

import { backLinkOf } from '$lib/card-data';
import { siteOrigin, siteUrl } from '$lib/const';
import * as m from '$lib/paraglide/messages.js';
import { reviewCardHref, reviewProductHref } from '$lib/review/paths';
import { toCore2026Code } from '$lib/starter-content';
import { productToExploreRoute } from '$lib/utility/product';
import { rewardRoute } from '$lib/utility/reward';

import { cardTextHtml, firstPrintingOf, hoverTextOf } from '../card-text';
import {
	type BuildQlTopic,
	buildQlTopics,
	type CardUsers,
	cardUsers,
	slimCard
} from '../card-users';
import { type CardInsightRow, entriesByCard, insightsAbout } from './by-card';
import {
	cardByCode,
	productsOfPage,
	reviewableCards,
	reviewableCodes,
	reviewProducts
} from './cards';
import type { ReviewEntry } from './entry';

function cardsMentionedIn(entries: ReviewEntry[]): Record<string, Card> {
	const mentioned: Record<string, Card> = {};
	for (const part of entries.flatMap((entry) => entry.parts ?? [])) {
		const codes =
			part.kind === 'cards'
				? part.codes
				: part.kind === 'text'
					? [...part.html.matchAll(/data-card-code="(\w+)"/g)].map((match) => match[1])
					: [];
		for (const code of codes) {
			const card = cardByCode.get(code);
			if (card !== undefined) mentioned[code] = slimCard(card);
		}
	}
	return mentioned;
}

/**
 * How a page shows up in search results.
 */
export interface ReviewCardSeo {
	title: string;
	description: string;
	image: string;
	jsonLd: object;
}

export interface ReviewCardPage {
	seo: ReviewCardSeo;
	card: Card;
	text: CardTextHtml;
	entries: ReviewEntry[];
	/**
	 * Cards the reviews link to, so hovering one needs no card data in the browser.
	 */
	mentioned: Record<string, Card>;
	/**
	 * The text of each card the reviews link to that has any, shown when hovering it.
	 */
	mentionedText: Record<string, CardTextHtml>;
	/**
	 * What reviews of other cards say with this card in mind.
	 */
	insights: CardInsightRow[];
	/**
	 * Which investigators of the latest point can take it. Not for investigators and weaknesses.
	 */
	users?: CardUsers;
	/**
	 * arkham.build searches made for this card, for each investigator who can take it.
	 */
	buildQl: BuildQlTopic[];
	arkhamBuildUrl: string;
	arkhamdbReviewsUrl: string;
}

/**
 * The name of a card, with what tells it apart from the other versions of it.
 */
function distinctCardName(card: Card): string {
	const others = reviewableCards.filter(
		(other) => other.name === card.name && toCore2026Code(other.code) !== card.code
	);
	const level = card.xp && others.length > 0 ? ` (${card.xp})` : '';
	const needsSubname =
		card.subname !== undefined && others.some((other) => (other.xp ?? 0) === (card.xp ?? 0));
	return `${card.name}${level}${needsSubname ? `: ${card.subname}` : ''}`;
}

/**
 * The same wording on every page, so nothing here depends on who reviewed the card.
 */
function reviewCardSeo(card: Card, entries: ReviewEntry[]): ReviewCardSeo {
	const name = distinctCardName(card);
	const title = m.review_card_seo_title({ name });
	const product = productsOfPage.get(card.code)?.[0] ?? card.product;
	// A Reward card from a campaign or scenario has no product page, only the Reward one.
	const ownProduct = reviewProducts.includes(product);
	const url = siteOrigin + reviewCardHref(card.code);
	const image = siteUrl(
		ownProduct ? `image/product/${product}.webp` : 'image/resource/review.webp'
	);
	const breadcrumb = {
		'@type': 'BreadcrumbList',
		itemListElement: [
			{ name: m.review_title(), path: '/review' },
			ownProduct
				? {
						name: stringUtils.productName(product),
						path: reviewProductHref(productToExploreRoute(product))
					}
				: { name: m.common_reward_cards(), path: reviewProductHref(rewardRoute) },
			{ name: card.name, path: reviewCardHref(card.code) }
		].map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: siteOrigin + item.path
		}))
	};
	const articles = entries
		.filter((entry) => entry.parts !== undefined)
		.map((entry) => ({
			'@type': 'Article',
			headline: title,
			url: `${url}#${entry.id}`,
			datePublished: entry.date,
			image,
			author: { '@type': 'Person', name: entry.person.name }
		}));
	return {
		title,
		description: m.review_card_seo_description({ name }),
		image,
		jsonLd: { '@context': 'https://schema.org', '@graph': [breadcrumb, ...articles] }
	};
}

export function reviewCardPage(code: string): ReviewCardPage | undefined {
	const card = cardByCode.get(code);
	if (card === undefined || !reviewableCodes.has(code) || toCore2026Code(code) !== code) {
		return undefined;
	}
	const entries = entriesByCard.get(code) ?? [];
	const mentioned = cardsMentionedIn(entries);
	return {
		seo: reviewCardSeo(card, entries),
		// The back of a card whose other side ArkhamDB lists as a card of its own shows like any other.
		card: { ...slimCard(card), backImageCode: card.backImageCode ?? backLinkOf(code) },
		text: cardTextHtml(code),
		entries,
		mentioned,
		mentionedText: hoverTextOf(mentioned),
		insights: insightsAbout(code),
		users: cardUsers(card),
		buildQl: buildQlTopics(card),
		arkhamBuildUrl: service.createArkhamBuildCardBrowserUrl(code),
		arkhamdbReviewsUrl: service.createArkhamDbCardReviewsBrowserUrl(firstPrintingOf(code))
	};
}
