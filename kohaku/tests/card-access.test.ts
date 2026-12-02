import { describe, expect, it } from 'vitest';

import type { Card } from '../src/type/data/player-card.js';
import { CardClass } from '../src/type/game/card-class.js';
import { canUse } from '../src/utility/card/who.js';

const investigator = {
  code: '01001',
  traits: ['Agency', 'Detective'],
  deckOptions: [{ faction: [CardClass.Guardian, CardClass.Neutral], level: { min: 0, max: 5 } }],
} as unknown as Card;

const neutral = (restrictions: Partial<Card['restrictions']>, xp = 1) =>
  ({
    code: '11101',
    cardClass: { class1: CardClass.Neutral },
    xp,
    restrictions: { investigator: [], investigatorCardCodes: [], trait: [], ...restrictions },
  }) as unknown as Card;

describe('restricted cards', () => {
  it('a Specialist is for the investigators of its traits', () => {
    expect(canUse(investigator, {}, neutral({ trait: ['detective', 'hunter'] }))).toBe(true);
    expect(canUse(investigator, {}, neutral({ trait: ['hunter'] }))).toBe(false);
  });

  it('still within what they can build with', () => {
    const limited = {
      ...investigator,
      deckOptions: [{ faction: [CardClass.Neutral], level: { min: 0, max: 2 } }],
    } as unknown as Card;
    expect(canUse(limited, {}, neutral({ trait: ['detective'] }, 3))).toBe(false);
  });

  it('a signature card is for its investigator', () => {
    expect(canUse(investigator, {}, neutral({ investigatorCardCodes: ['01001'] }))).toBe(true);
    expect(canUse(investigator, {}, neutral({ investigatorCardCodes: ['01002'] }))).toBe(false);
  });

  it('a card for neither is for no one', () => {
    expect(canUse(investigator, {}, neutral({}))).toBe(false);
  });
});
