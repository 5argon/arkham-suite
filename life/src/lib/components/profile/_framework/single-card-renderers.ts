/** The renderers of a player card's page, by widget id. Each reads the page's card from `c.card`. */
import {
	cardUsageCounts,
	decksRunningCard,
	difficultyShares,
	purchaseTiming,
	removalTiming
} from '$lib/campaign/decks/single-card';
import { usableCards, type CardBack } from '$lib/campaign/decks/deck-access';
import { cardByCode } from '$lib/card-data';
import { ALL_DIFFICULTIES } from '$lib/campaign/profile/profile-settings';
import { trackedTierList } from '$lib/campaign/records/tracking';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import CardDecksView from '../cards/single/CardDecksView.svelte';
import CardDifficultyView from '../cards/single/CardDifficultyView.svelte';
import InvestigatorUsageView from '../investigators/InvestigatorUsageView.svelte';
import CardTimingView from '../cards/single/CardTimingView.svelte';
import { campaignsShown } from './deck-source';
import { pageProducts } from './tracked-chapter';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';

const code = (c: RenderContext): string => c.card ?? '';
const level = (c: RenderContext): number => cardByCode(code(c))?.xp ?? 0;
const running = (c: RenderContext) => decksRunningCard(c.payload.deckHistory, code(c));
/** The XP a deck had spent by a version. */
const spentAt = (d: DeckHistoryEntry, version: number | undefined): number =>
	version === undefined ? 0 : (d.xpPath?.[version] ?? 0);

export const SINGLE_CARD_RENDERERS: Record<string, WidgetRenderer> = {
	cardInvestigators: widget(InvestigatorUsageView, (c) => {
		const card = cardByCode(code(c));
		const decks = running(c);
		return {
			trackedProducts: pageProducts(c),
			filter: null,
			takes: (investigator: string, back: CardBack) =>
				!!card && usableCards(investigator, back).has(card.code),
			careers: cardUsageCounts(decks),
			shareText: m.cards_single_investigators_share
		};
	}),
	cardDecks: widget(CardDecksView, (c) => ({ decks: running(c), campaigns: campaignsShown(c) })),
	cardDifficulty: widget(CardDifficultyView, (c) => ({
		shares: difficultyShares(
			c.payload.deckHistory,
			code(c),
			ALL_DIFFICULTIES.filter((d) =>
				trackedTierList(c.payload.settings.trackedDifficulties).includes(d)
			)
		),
		campaigns: campaignsShown(c)
	})),
	cardRemoval: {
		...widget(CardTimingView, (c) => {
			const t = removalTiming(running(c), code(c));
			return {
				moved: t.removed,
				stayed: t.kept,
				bands: t.bands,
				movedLabel: m.cards_single_removed(),
				stayedLabel: m.cards_single_kept(),
				stayedColumn: m.cards_single_kept_short(),
				chartLabel: m.cards_single_removal_chart(),
				stayedFirst: false,
				at: (d: DeckHistoryEntry) =>
					m.cards_single_removed_at({ xp: spentAt(d, d.cardsOut?.[code(c)]) }),
				listTitle: m.cards_single_removed_list(),
				campaigns: campaignsShown(c)
			};
		}),
		// A card with a level is bought; the Bought widget tells it.
		skip: (c) => level(c) > 0
	},
	cardPurchase: {
		...widget(CardTimingView, (c) => {
			const t = purchaseTiming(running(c), code(c));
			return {
				moved: t.bought,
				stayed: t.atStart,
				bands: t.bands,
				movedLabel: m.cards_single_bought(),
				stayedLabel: m.cards_single_at_start(),
				stayedColumn: m.cards_single_at_start_short(),
				chartLabel: m.cards_single_purchase_chart(),
				stayedFirst: true,
				at: (d: DeckHistoryEntry) =>
					m.cards_single_bought_at({ xp: spentAt(d, d.cardsIn?.[code(c)]) }),
				listTitle: m.cards_single_bought_list(),
				campaigns: campaignsShown(c)
			};
		}),
		skip: (c) => level(c) === 0
	}
};
