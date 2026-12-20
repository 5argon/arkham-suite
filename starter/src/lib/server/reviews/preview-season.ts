import type { Card, Product } from '@5argon/arkham-kohaku';
import type { ReviewCountsData, ReviewRowData, TemporaryCard } from '@5argon/arkham-life-ui';

import { cardByCode, reviewProducts } from './cards';
import { previewGroups, type TemporaryCardJson } from './files';
import { sourceEntry } from './source-entry';

/**
 * One line of a card a preview showed: the card, or what's known of it before it's in the card data.
 */
export type PreviewCardLine =
	{ card: Card; temporary?: undefined } | { card?: undefined; temporary: TemporaryCard };

export interface PreviewSeasonRow {
	entry: ReviewRowData;
	cards: PreviewCardLine[];
}

/**
 * Products with a preview season, with how many previews each had. Goes by what's listed rather than
 * by card data, which a product in its preview season doesn't have yet.
 */
export function previewSeasonSummaries(): { product: Product; counts: ReviewCountsData }[] {
	return reviewProducts.flatMap((product) => {
		const external = previewGroups
			.filter((group) => group.products.includes(product))
			.reduce((sum, group) => sum + group.sources.length, 0);
		return external === 0 ? [] : [{ product, counts: { written: 0, external } }];
	});
}

function temporaryCard(on: TemporaryCardJson): TemporaryCard {
	const [class1, class2, class3] = Array.isArray(on.class) ? on.class : [on.class];
	return {
		name: on.name,
		cardType: on.type,
		cardClass: { class1, class2, class3 },
		xp: on.level
	};
}

/**
 * A product's preview season as it happened, whether or not it's known yet which cards a preview
 * showed.
 */
export function previewSeasonGroups(product: Product) {
	return previewGroups
		.filter((group) => group.products.includes(product))
		.map((group) => ({
			title: group.title,
			rows: group.sources.map((source): PreviewSeasonRow => ({
				entry: sourceEntry(source, undefined, true),
				cards: source.cards.flatMap((on): PreviewCardLine[] => {
					if (!('code' in on)) return [{ temporary: temporaryCard(on) }];
					const card = cardByCode.get(on.code);
					return card ? [{ card }] : [];
				})
			}))
		}));
}
