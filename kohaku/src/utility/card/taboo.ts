import { Card, Taboo } from '../../type/index.js';

export interface TabooApplicationResult {
  anyChanges: boolean;
  card: Card;
}

export function applyTabooToCard(card: Card, taboo: Taboo | null): TabooApplicationResult {
  if (!taboo) return { anyChanges: false, card };

  const tabooCard = taboo.cards.find((tc) => tc.code === card.code);
  if (!tabooCard) return { anyChanges: false, card };

  const modifiedCard: Card = { ...card };

  let anyChanges = false;
  if (tabooCard.xp !== undefined) {
    modifiedCard.chained = tabooCard.xp;
    anyChanges = true;
  }

  if (tabooCard.exceptional !== undefined) {
    modifiedCard.exceptional = !!tabooCard.exceptional;
    anyChanges = true;
  }

  if (tabooCard.deck_limit !== undefined) {
    modifiedCard.deckLimit = tabooCard.deck_limit;
    anyChanges = true;
  }

  // TODO: The other kinds of taboo.

  return { anyChanges, card: modifiedCard };
}
