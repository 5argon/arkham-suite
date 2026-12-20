import {
	type Card,
	type CardCode,
	CardType,
	card as cardUtils,
	deck as deckUtils,
	Slot
} from '@5argon/arkham-kohaku';

import type {
	EvergreenDeckState,
	EvergreenFocus,
	EvergreenState,
	EvergreenZone,
	PoolEntry
} from './types';

export function matchesFocus(card: Card, focus: EvergreenFocus): boolean {
	switch (focus) {
		case 'none':
			return true;
		case 'hand':
			return (card.slots ?? []).some((slot) => slot === Slot.Hand || slot === Slot.HandX2);
		case 'ally':
			return (card.slots ?? []).includes(Slot.Ally);
		case 'skill':
			return card.cardType === CardType.Skill;
	}
}

/**
 * Copies in one deck of every printing with this title key, which is what the deck limit counts.
 */
export function titleCountInDeck(
	deck: EvergreenDeckState,
	pool: Map<CardCode, PoolEntry>,
	titleKey: string
): number {
	let count = 0;
	for (const zone of ['main', 'side'] as const) {
		for (const [code, qty] of Object.entries(deck[zone])) {
			if (pool.get(code)?.titleKey === titleKey) count += qty;
		}
	}
	return count;
}

/**
 * The tool's simplification: level 0 goes to the main deck, level 1+ always
 * goes to the side deck.
 */
export function routeZone(card: Card): EvergreenZone {
	return (card.xp ?? 0) === 0 ? 'main' : 'side';
}

export function deckLimitOf(card: Card): number {
	return card.deckLimit ?? 2;
}

export function inDeckOf(deck: EvergreenDeckState, code: CardCode): number {
	return (deck.main[code] ?? 0) + (deck.side[code] ?? 0);
}

export function draftedOf(state: EvergreenState, code: CardCode): number {
	return state.decks.reduce((sum, deck) => sum + inDeckOf(deck, code), 0);
}

/**
 * Copies a pickup may take from the collection: what is left, or a full set when unlimited.
 */
export function availableOf(
	state: EvergreenState,
	pool: Map<CardCode, PoolEntry>,
	code: CardCode
): number {
	const entry = pool.get(code);
	if (entry === undefined) return 0;
	return state.unlimited ? deckLimitOf(entry.card) : remainingOf(state, pool, code);
}

/**
 * Copies of an overlapping card claimed across the whole team, against what
 * the owned products physically contain.
 */
export type Overlap = deckUtils.QuantityOverlap;

/**
 * Cards the decks claim more copies of than the products have, from unlimited pickups or from
 * starting with published decks.
 */
export function teamOverlaps(
	state: EvergreenState,
	pool: Map<CardCode, PoolEntry>
): Map<CardCode, Overlap> {
	const overlaps = deckUtils.findQuantityOverlaps(
		state.decks.map((deck) => [...Object.entries(deck.main), ...Object.entries(deck.side)]),
		(code) => pool.get(code)?.total
	);
	return new Map(overlaps.map((overlap) => [overlap.code, overlap]));
}

export function overlappingStacksOf(
	deck: EvergreenDeckState,
	overlaps: ReadonlyMap<CardCode, Overlap>
): number {
	return [...Object.keys(deck.main), ...Object.keys(deck.side)].filter((code) => overlaps.has(code))
		.length;
}

export function remainingOf(
	state: EvergreenState,
	pool: Map<CardCode, PoolEntry>,
	code: CardCode
): number {
	const entry = pool.get(code);
	if (entry === undefined) return 0;
	return Math.max(0, entry.total - draftedOf(state, code));
}

/**
 * Copies one pickup asks for, before what is available limits it.
 */
export function wantOf(state: EvergreenState, card: Card): number {
	return state.pickMode === 'one' ? 1 : deckLimitOf(card);
}

/**
 * How many copies one pickup moves into a deck, for both drag and drop and the click picker.
 */
export function computeMoveQuantity(args: {
	want: number;
	remainingAtSource: number;
	deckLimit: number;
	inTargetDeck: number;
}): number {
	return Math.max(
		0,
		Math.min(args.want, args.remainingAtSource, args.deckLimit - args.inTargetDeck)
	);
}

/**
 * Which players can use each pool card, parallel to setup.investigators.
 */
export function buildEligibility(
	investigators: Card[],
	pool: Map<CardCode, PoolEntry>
): Map<CardCode, boolean[]> {
	const map = new Map<CardCode, boolean[]>();
	for (const entry of pool.values()) {
		map.set(
			entry.card.code,
			investigators.map((inv) => cardUtils.canUse(inv, {}, entry.card))
		);
	}
	return map;
}

function addToZone(deck: EvergreenDeckState, zone: EvergreenZone, code: CardCode, qty: number) {
	deck[zone][code] = (deck[zone][code] ?? 0) + qty;
}

function removeFromZone(
	deck: EvergreenDeckState,
	zone: EvergreenZone,
	code: CardCode,
	qty: number
): number {
	const held = deck[zone][code] ?? 0;
	const removed = Math.min(held, qty);
	if (removed === 0) return 0;
	if (held - removed === 0) {
		delete deck[zone][code];
	} else {
		deck[zone][code] = held - removed;
	}
	return removed;
}

/**
 * Collection -> deck. Returns how many copies actually moved (0 = rejected).
 */
export function moveToDeck(
	state: EvergreenState,
	pool: Map<CardCode, PoolEntry>,
	card: Card,
	deckIndex: number,
	want: number = wantOf(state, card)
): number {
	const deck = state.decks[deckIndex];
	if (deck === undefined) return 0;
	const entry = pool.get(card.code);
	const qty = computeMoveQuantity({
		want,
		remainingAtSource: availableOf(state, pool, card.code),
		deckLimit: deckLimitOf(card),
		inTargetDeck: entry ? titleCountInDeck(deck, pool, entry.titleKey) : inDeckOf(deck, card.code)
	});
	if (qty === 0) return 0;
	addToZone(deck, routeZone(card), card.code, qty);
	return qty;
}

/**
 * Deck -> collection. Returns how many copies actually returned.
 */
export function returnToCollection(
	state: EvergreenState,
	card: Card,
	deckIndex: number,
	zone: EvergreenZone,
	want: number = wantOf(state, card)
): number {
	const deck = state.decks[deckIndex];
	if (deck === undefined) return 0;
	return removeFromZone(deck, zone, card.code, want);
}

/**
 * Deck -> another deck. Copies that do not fit the target (its deck limit)
 * stay in the source. Returns how many copies actually moved.
 */
export function moveBetweenDecks(
	state: EvergreenState,
	pool: Map<CardCode, PoolEntry>,
	card: Card,
	fromIndex: number,
	fromZone: EvergreenZone,
	toIndex: number,
	want: number = wantOf(state, card)
): number {
	const from = state.decks[fromIndex];
	const to = state.decks[toIndex];
	if (from === undefined || to === undefined || fromIndex === toIndex) return 0;
	const held = from[fromZone][card.code] ?? 0;
	const entry = pool.get(card.code);
	const qty = computeMoveQuantity({
		want,
		remainingAtSource: held,
		deckLimit: deckLimitOf(card),
		inTargetDeck: entry ? titleCountInDeck(to, pool, entry.titleKey) : inDeckOf(to, card.code)
	});
	if (qty === 0) return 0;
	removeFromZone(from, fromZone, card.code, qty);
	addToZone(to, routeZone(card), card.code, qty);
	return qty;
}

/**
 * Without the fixed items, which deck state never has.
 */
export function mainDeckCount(deck: EvergreenDeckState): number {
	return Object.values(deck.main).reduce((sum, q) => sum + q, 0);
}

export function sideDeckXp(
	deck: EvergreenDeckState,
	resolveCard: (code: CardCode) => Card
): number {
	return Object.entries(deck.side).reduce(
		(sum, [code, qty]) => sum + (resolveCard(code).xp ?? 0) * qty,
		0
	);
}
