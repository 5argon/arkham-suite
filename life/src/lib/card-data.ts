import type { AhdbCard, Card } from '@5argon/arkham-kohaku';
import {
	type AhdbTabooList,
	ahdbTabooListToTabooList,
	card as cardUtils,
	CardResolver,
	type TabooLists
} from '@5argon/arkham-kohaku';
import cardsData from './data/cards.json';
import tabooData from './data/taboos.json';

let cardResolverCache: CardResolver | null = null;
let resolvedCardsCache: Card[] | null = null;
let cardsByCodeCache: Map<string, Card> | null = null;
let playerCardsCache: Card[] | null = null;
let cardXpByCodeCache: Map<string, number> | null = null;
let tabooListsCache: TabooLists | null = null;

export function createCardResolver(): CardResolver {
	if (!cardResolverCache) {
		const ahdbCards = cardsData as unknown as AhdbCard[];
		cardResolverCache = new CardResolver(ahdbCards);
	}
	return cardResolverCache;
}

export function getAllCards(): Card[] {
	if (!resolvedCardsCache) {
		const resolver = createCardResolver();
		resolvedCardsCache = resolver.allResolvedCards();
	}
	return resolvedCardsCache;
}

/** Every resolved card keyed by code, built once per session. */
export function cardsByCode(): ReadonlyMap<string, Card> {
	if (!cardsByCodeCache) {
		cardsByCodeCache = new Map(getAllCards().map((c) => [c.code, c]));
	}
	return cardsByCodeCache;
}

export function cardByCode(code: string): Card | undefined {
	return cardsByCode().get(code);
}

/** The player cards a person can pick as a portrait: every non-campaign player card. */
export function playerCards(): Card[] {
	playerCardsCache ??= getAllCards().filter(cardUtils.playerCardsNonCampaignFilter);
	return playerCardsCache;
}

export function randomPlayerCard(): Card | null {
	const cards = playerCards();
	return cards[Math.floor(Math.random() * cards.length)] ?? null;
}

/** Every card's level by code (0 for a card without one), built once per session. */
export function cardXpByCode(): Map<string, number> {
	cardXpByCodeCache ??= new Map(getAllCards().map((c) => [c.code, c.xp ?? 0]));
	return cardXpByCodeCache;
}

export function loadAllTabooLists(): TabooLists {
	if (!tabooListsCache) {
		const ahdbTaboos = tabooData as unknown as AhdbTabooList;
		tabooListsCache = ahdbTabooListToTabooList(ahdbTaboos);
	}
	return tabooListsCache;
}
