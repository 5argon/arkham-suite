import type { AhdbCard } from '@5argon/arkham-kohaku';
import {
	type AhdbTabooList,
	ahdbTabooListToTabooList,
	CardResolver,
	type TabooLists
} from '@5argon/arkham-kohaku';
import { PUBLIC_CARD_CDN_URL } from '$app/env/public';
import tabooData from '../data/taboos.json';

const CARDS_JSON_URL = `${PUBLIC_CARD_CDN_URL}/cards.json`;

let cardsCache: CardResolver | null = null;

/**
 * Reads the cards from the CDN, so the large JSON stays out of the worker's code.
 */
export async function createCardResolver(fetch: typeof globalThis.fetch): Promise<CardResolver> {
	if (cardsCache) {
		return cardsCache;
	}

	const response = await fetch(CARDS_JSON_URL);
	if (!response.ok) {
		throw new Error(`Failed to fetch cards.json from ${CARDS_JSON_URL}: ${response.statusText}`);
	}
	const ahdbCards = (await response.json()) as AhdbCard[];

	cardsCache = new CardResolver(ahdbCards);

	return cardsCache;
}

export function loadAllTabooLists(): TabooLists {
	const ahdbTaboos = tabooData as unknown as AhdbTabooList;
	return ahdbTabooListToTabooList(ahdbTaboos);
}
