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

describe('customizable cards', () => {
  const axe = {
    code: '09022',
    cardClass: { class1: CardClass.Guardian },
    xp: 0,
    traits: ['Item', 'Weapon', 'Melee'],
    customizationOptions: [
      { xp: 1, traits: ['Item', 'Weapon', 'Melee', 'Relic'] },
      { xp: 1, tags: ['hd', 'hh'] },
      { xp: 3 },
    ],
  } as unknown as Card;
  const checked = (...boxes: [index: number, checked: number][]) => ({
    customizableMetas: boxes.map(([index, n]) => ({
      forCustomizableCard: '09022',
      index,
      checked: n,
    })),
  });
  const building = (...deckOptions: object[]) =>
    ({ ...investigator, deckOptions }) as unknown as Card;

  it('have the traits of their upgrades', () => {
    const relics = building({ trait: ['relic'], level: { min: 0, max: 4 } });
    expect(canUse(relics, {}, axe)).toBe(false);
    expect(canUse(relics, checked([0, 1]), axe)).toBe(true);
    expect(canUse(relics, checked([1, 1]), axe)).toBe(false);
  });

  it('have the tags of their upgrades', () => {
    const healing = building({ tag: ['hh'], level: { min: 0, max: 5 } });
    expect(canUse(healing, {}, axe)).toBe(false);
    expect(canUse(healing, checked([1, 1]), axe)).toBe(true);
  });

  it('have the level of their boxes', () => {
    const levelZero = building({ faction: [CardClass.Guardian], level: { min: 0, max: 0 } });
    expect(canUse(levelZero, {}, axe)).toBe(true);
    expect(canUse(levelZero, checked([0, 1]), axe)).toBe(false);
    const levelOne = building({ faction: [CardClass.Guardian], level: { min: 0, max: 1 } });
    expect(canUse(levelOne, checked([0, 1], [1, 1]), axe)).toBe(true);
    expect(canUse(levelOne, checked([2, 3]), axe)).toBe(false);
  });
});
