import { describe, expect, it } from 'vitest';
import { BasicAction, CardResolver, type AhdbCard } from '../src/index.js';

function actionsOf(text: string | undefined) {
  const ahdb = {
    code: '01024',
    name: 'Test',
    type_code: 'event',
    faction_code: 'guardian',
    pack_code: 'core',
    position: 24,
    quantity: 2,
    text,
  } as unknown as AhdbCard;
  return new CardResolver([ahdb]).allResolvedCards()[0].actions;
}

describe('card actions', () => {
  it('reads the bold action of an ability in both templates', () => {
    expect(actionsOf('<b>Fight.</b> This attack deals +1 damage.')).toEqual([BasicAction.Fight]);
    expect(actionsOf('<b>Evade</b> ([agility]). You get +1.')).toEqual([BasicAction.Evade]);
    expect(actionsOf('[action]: <b>Parley</b>. Choose an enemy.')).toEqual([BasicAction.Parley]);
    expect(actionsOf('<b>Engage. Fight.</b> Attack.')).toEqual([BasicAction.Fight]);
    expect(actionsOf('<b>Fight</b> ([combat]) or <b>Evade</b> ([agility]).')).toEqual([
      BasicAction.Fight,
      BasicAction.Evade,
    ]);
  });

  it('ignores text about an action', () => {
    expect(actionsOf('When you perform a <b>Fight</b> action, exhaust it.')).toBeUndefined();
    expect(actionsOf('Fast.')).toBeUndefined();
    expect(actionsOf(undefined)).toBeUndefined();
  });
});
