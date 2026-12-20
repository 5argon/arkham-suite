import { Card } from '../../type/data/player-card.js';
import { Deck } from '../../type/data/deck.js';
import { isRandomBasicWeakness } from '../card/util.js';

/** A card that the decks together have too many copies of. */
export interface QuantityOverlap {
  code: string;
  used: number;
  available: number;
  /** In the order of the decks. */
  perDeck: number[];
}

/**
 * Each tool has its own idea of what is available: one copy of each product, the products the
 * player owns...
 *
 * @param decks Card codes and quantities. The quantities of a code repeated within a deck (main and
 * side deck) add up.
 * @param availableOf `undefined` leaves the card out.
 */
export function findQuantityOverlaps(
  decks: Iterable<readonly [string, number]>[],
  availableOf: (code: string) => number | undefined
): QuantityOverlap[] {
  const perCode = new Map<string, number[]>();
  decks.forEach((deck, deckIndex) => {
    for (const [code, quantity] of deck) {
      let perDeck = perCode.get(code);
      if (perDeck === undefined) {
        perDeck = decks.map(() => 0);
        perCode.set(code, perDeck);
      }
      perDeck[deckIndex] += quantity;
    }
  });

  const overlaps: QuantityOverlap[] = [];
  for (const [code, perDeck] of perCode) {
    const available = availableOf(code);
    if (available === undefined) continue;
    const used = perDeck.reduce((sum, quantity) => sum + quantity, 0);
    if (used > available) overlaps.push({ code, used, available, perDeck });
  }
  return overlaps;
}

export interface DeckOverlapInfo {
  cardCode: string;
  card: Card;
  totalQuantity: number;
  cardLimit: number;
  /** By deck id. */
  deckQuantities: Map<string | number, number>;
}

export interface DeckCombinationOverlap {
  decks: Deck[];
  overlaps: DeckOverlapInfo[];
}

/**
 * The cards the decks need more copies of than their product has, assuming one copy of each
 * product. Side decks count by default, since the cards of a starter deck's upgrades have to be
 * gathered too. Random basic weaknesses never count.
 */
export function findDeckOverlaps(
  decks: Deck[],
  options: { excludeSideDeck?: boolean } = {}
): DeckOverlapInfo[] {
  const cards = new Map<string, Card>();
  const counted = decks.map((deck) => {
    const zones = options.excludeSideDeck ? deck.mainDeck : [...deck.mainDeck, ...deck.sideDeck];
    return zones.map((cq): [string, number] => {
      cards.set(cq.card.code, cq.card);
      return [cq.card.code, cq.quantity];
    });
  });

  return findQuantityOverlaps(counted, (code) => {
    const card = cards.get(code);
    if (card === undefined || isRandomBasicWeakness(card) || card.quantity <= 0) return undefined;
    return card.quantity;
  }).map((overlap) => {
    const deckQuantities = new Map<string | number, number>();
    overlap.perDeck.forEach((quantity, deckIndex) => {
      if (quantity === 0) return;
      const id = decks[deckIndex].id;
      deckQuantities.set(id, (deckQuantities.get(id) ?? 0) + quantity);
    });
    const card = cards.get(overlap.code)!;
    return {
      cardCode: overlap.code,
      card,
      totalQuantity: overlap.used,
      cardLimit: overlap.available,
      deckQuantities,
    };
  });
}

export function generateDeckCombinations(decks: Deck[], size: number): Deck[][] {
  const combinations: Deck[][] = [];

  function combine(start: number, current: Deck[]) {
    if (current.length === size) {
      combinations.push([...current]);
      return;
    }

    for (let i = start; i < decks.length; i++) {
      current.push(decks[i]);
      combine(i + 1, current);
      current.pop();
    }
  }

  combine(0, []);
  return combinations;
}

/** 8 copies of a card limited to 4 count as 4. */
function excessCopies(overlaps: DeckOverlapInfo[]): number {
  return overlaps.reduce((sum, overlap) => sum + overlap.totalQuantity - overlap.cardLimit, 0);
}

/**
 * Every team of `teamSize` decks. Those with the fewest overlapping cards come first, then those
 * with the fewest {@link excessCopies}.
 */
export function findTeamOverlaps(
  decks: Deck[],
  teamSize: number,
  options: { excludeSideDeck?: boolean } = {}
): DeckCombinationOverlap[] {
  const combinations = generateDeckCombinations(decks, teamSize);
  const results: DeckCombinationOverlap[] = [];

  for (const combo of combinations) {
    const overlaps = findDeckOverlaps(combo, options);
    results.push({
      decks: combo,
      overlaps: overlaps,
    });
  }

  results.sort(
    (a, b) =>
      a.overlaps.length - b.overlaps.length || excessCopies(a.overlaps) - excessCopies(b.overlaps)
  );

  return results;
}
