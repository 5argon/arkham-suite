/** The card-type pages under a profile's cards page (core set, asset, event, skill, keywords,
 *  traits, levels, function, extra, illustrator) and the multi-class cards', beside the per-class pages: each slug's layout pane and display name. */
import * as m from '$lib/paraglide/messages.js';
import { CARD_SUBPAGE_SLUGS, type CardSubpageSlug } from './card-subpage-slugs';
import type { SharedPaneId } from './profile-settings';

export type { CardSubpageSlug };

export interface CardSubpage {
	/** URL segment under `/cards`. */
	slug: CardSubpageSlug;
	/** The stored layout pane the page renders. */
	pane: SharedPaneId;
	name: () => string;
	/** Listed with the class pages, not the card types. */
	byClass?: true;
}

const PAGES: Record<CardSubpageSlug, Omit<CardSubpage, 'slug'>> = {
	core: { pane: 'cardsCore', name: m.cards_core_name },
	asset: { pane: 'cardsAsset', name: m.cards_asset_name },
	event: { pane: 'cardsEvent', name: m.cards_event_name },
	skill: { pane: 'cardsSkill', name: m.cards_skill_name },
	keywords: { pane: 'cardsKeywords', name: m.cards_keywords_name },
	traits: { pane: 'cardsTraits', name: m.cards_traits_name },
	levels: { pane: 'cardsLevels', name: m.cards_levels_name },
	function: { pane: 'cardsFunction', name: m.cards_function_name },
	extra: { pane: 'cardsExtra', name: m.cards_extra_name },
	illustrator: { pane: 'cardsIllustrator', name: m.cards_illustrator_name },
	'multi-class': { pane: 'cardsMultiClass', name: m.cards_multi_class_name, byClass: true }
};

/** In nav order. */
export const CARD_SUBPAGES: CardSubpage[] = CARD_SUBPAGE_SLUGS.map((slug) => ({
	slug,
	...PAGES[slug]
}));

/** The card-type page behind a URL slug, or null when the slug is not one. */
export function resolveCardSubpageSlug(slug: string): CardSubpage | null {
	return CARD_SUBPAGES.find((s) => s.slug === slug) ?? null;
}
