/** The renderers of a player card's page, by widget id. Each reads the page's card from `c.card`. */
import {
	cardUsageCounts,
	memberUsage,
	decksRunningCard,
	difficultyShares,
	purchaseTiming,
	removalTiming
} from '$lib/campaign/decks/single-card';
import { usableCards, type CardBack } from '$lib/campaign/decks/deck-access';
import { cardByCode } from '$lib/card-data';
import { hasParallelBack } from '$lib/campaign/decks/card-identity';
import { cardLabel } from '$lib/campaign/decks/card-views';
import { ALL_DIFFICULTIES } from '$lib/campaign/profile/profile-settings';
import { trackedTierList } from '$lib/campaign/records/tracking';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import CardDecksView from '../cards/single/CardDecksView.svelte';
import CardDifficultyView from '../cards/single/CardDifficultyView.svelte';
import CardPlayersView from '../cards/single/CardPlayersView.svelte';
import InvestigatorUsageView from '../investigators/InvestigatorUsageView.svelte';
import CardTimingView from '../cards/single/CardTimingView.svelte';
import { campaignsShown } from './deck-source';
import { pageProducts } from './tracked-chapter';
import { widget, type RenderContext, type WidgetRenderer } from './widget-renderer';

const code = (c: RenderContext): string => c.card ?? '';
/** The page card's name, "Machete"; empty off a card's page. */
const cardName = (c: RenderContext): string => {
	const card = cardByCode(code(c));
	return card ? cardLabel(card) : '';
};
/** "Decks That Used Machete by Difficulty". */
const difficultyTitle = (c: RenderContext): string =>
	cardName(c) ? m.widget_card_difficulty_of({ card: cardName(c) }) : m.widget_card_difficulty();
/** "Investigators Who Played Machete". */
const investigatorsTitle = (c: RenderContext): string => {
	const card = cardByCode(code(c));
	return card
		? m.widget_card_investigators_of({ card: cardLabel(card) })
		: m.widget_card_investigators();
};
/** "Decks That Used Machete". */
const decksTitle = (c: RenderContext): string => {
	const card = cardByCode(code(c));
	return card ? m.widget_card_decks_of({ card: cardLabel(card) }) : m.widget_card_decks();
};
const level = (c: RenderContext): number => cardByCode(code(c))?.xp ?? 0;
const running = (c: RenderContext) => decksRunningCard(c.payload.deckHistory, code(c));
/** A deck could use the card when its investigator can take it on the back it was built on. */
const canUse =
	(c: RenderContext) =>
	(d: DeckHistoryEntry): boolean =>
		usableCards(d.investigator, hasParallelBack(d.parallel) ? 'parallel' : 'regular').has(code(c));
/** The XP a deck had earned by a version. */
const earnedAt = (d: DeckHistoryEntry, version: number | undefined): number =>
	version === undefined ? 0 : (d.earnedXp?.[version] ?? 0);

export const SINGLE_CARD_RENDERERS: Record<string, WidgetRenderer> = {
	cardInvestigators: widget(
		InvestigatorUsageView,
		(c) => {
			const card = cardByCode(code(c));
			const decks = running(c);
			return {
				trackedProducts: pageProducts(c),
				filter: null,
				takes: (investigator: string, back: CardBack) =>
					!!card && usableCards(investigator, back).has(card.code),
				careers: cardUsageCounts(decks),
				decks,
				campaigns: campaignsShown(c)
			};
		},
		investigatorsTitle
	),
	cardPlayers: {
		...widget(
			CardPlayersView,
			(c) => ({
				usage: memberUsage(
					c.payload.deckHistory,
					code(c),
					c.payload.subject.members.length,
					canUse(c)
				),
				campaigns: campaignsShown(c)
			}),
			(c) =>
				cardName(c) ? m.widget_card_players_of({ card: cardName(c) }) : m.widget_card_players()
		),
		// Only a play group has members to rank.
		skip: (c) => c.payload.subject.members.length < 2
	},
	cardDecks: widget(
		CardDecksView,
		(c) => ({ decks: running(c), campaigns: campaignsShown(c), title: decksTitle(c) }),
		decksTitle
	),
	cardDifficulty: widget(
		CardDifficultyView,
		(c) => ({
			shares: difficultyShares(
				c.payload.deckHistory,
				code(c),
				ALL_DIFFICULTIES.filter((d) =>
					trackedTierList(c.payload.settings.trackedDifficulties).includes(d)
				),
				canUse(c)
			),
			campaigns: campaignsShown(c)
		}),
		difficultyTitle
	),
	cardRemoval: {
		...widget(CardTimingView, (c) => {
			const t = removalTiming(running(c), code(c));
			return {
				moved: t.removed,
				bands: t.bands,
				movedLabel: m.cards_single_removed(),
				chartLabel: m.cards_single_removal_chart(),
				empty: m.cards_single_removed_none(),
				at: (d: DeckHistoryEntry) =>
					m.cards_single_removed_at({ xp: earnedAt(d, d.cardsOut?.[code(c)]) }),
				listTitle: m.cards_single_removed_list(),
				campaigns: campaignsShown(c)
			};
		}),
		// A card with a level is bought; the Purchase widget tells it.
		skip: (c) => level(c) > 0
	},
	cardPurchase: {
		...widget(CardTimingView, (c) => {
			const t = purchaseTiming(running(c), code(c));
			return {
				moved: t.bought,
				bands: t.bands,
				movedLabel: m.cards_single_bought(),
				empty: m.cards_single_purchased_none(),
				chartLabel: m.cards_single_purchase_chart(),
				at: (d: DeckHistoryEntry) =>
					m.cards_single_purchased_at({ xp: earnedAt(d, d.cardsIn?.[code(c)]) }),
				listTitle: m.cards_single_purchased_list(),
				campaigns: campaignsShown(c)
			};
		}),
		skip: (c) => level(c) === 0
	}
};
