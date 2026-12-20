import { Deck } from '../../type/index.js';

/** Counts the XP of the taboo list only if the cards have it applied. */
export function calculateDeckXp(deck: Deck): number {
  const xp = deck.mainDeck.reduce((a, b) => {
    const card = b.card;
    if (card === null) {
      return a;
    }
    const baseXp = (card.xp ?? 0) + (card.chained ?? 0);
    const realXp = card.exceptional ? baseXp * 2 : baseXp;
    return a + realXp * b.quantity;
  }, 0);
  const customizableXp =
    deck.meta.customizableMetas?.reduce((a, b) => {
      return a + b.checked;
    }, 0) ?? 0;
  return xp + customizableXp;
}
