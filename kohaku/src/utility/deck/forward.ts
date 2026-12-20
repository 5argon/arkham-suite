import { Deck, CardQuantity } from '../../type/data/deck.js';
import { CardResolver } from '../../type/data/resolver.js';
import { coreCardToRcoreCard } from '../card/util.js';
import { applyTabooToDeck, TabooToDeckApplicationResult } from './taboo.js';

/** With the Revised Core Set printing of the Core Set cards, so both count as the same card. */
export function forwardDeckToRcore(deck: Deck, cardResolver: CardResolver): Deck {
  function forwardCardQuantities(cardQuantities: CardQuantity[]): CardQuantity[] {
    // A deck with both printings of a card (01088 and 01588) gets a single entry for it.
    const merged = new Map<string, CardQuantity>();
    for (const cq of cardQuantities) {
      const card = coreCardToRcoreCard(cq.card, cardResolver);
      const existing = merged.get(card.code);
      if (existing) {
        existing.quantity += cq.quantity;
      } else {
        merged.set(card.code, { card, quantity: cq.quantity });
      }
    }
    return [...merged.values()];
  }

  return {
    ...deck,
    investigator: coreCardToRcoreCard(deck.investigator, cardResolver),
    mainDeck: forwardCardQuantities(deck.mainDeck),
    sideDeck: forwardCardQuantities(deck.sideDeck),
    mainDeckIgnoreLimit: forwardCardQuantities(deck.mainDeckIgnoreLimit),
  };
}

export function forwardToLatest(deck: Deck): Deck {
  let current = deck;
  while (current.nextDeck !== undefined) {
    current = current.nextDeck;
  }
  return current;
}

/** The Revised Core Set printings, with the deck's taboo list applied. */
export function forwardDefault(
  deck: Deck,
  cardResolver: CardResolver
): TabooToDeckApplicationResult {
  const rcore = forwardDeckToRcore(deck, cardResolver);
  const result = applyTabooToDeck(rcore);
  return result;
}
