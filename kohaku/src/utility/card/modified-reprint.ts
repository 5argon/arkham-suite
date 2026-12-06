import { Card, CardCode } from '../../type/index.js';

/**
 * The cards the rules (13.1) list as modified reprints: reprinted under the same name, but altered enough
 * to be mechanically distinct from the card in `duplicateOf`. A deck may use either the original or
 * the modified reprint, not both.
 */
export const modifiedReprints: readonly CardCode[] = [
  '12020', // Machete
  '12032', // Laboratory Assistant
  '12064', // Premonition
  '12065', // Ward of Protection
  '12077', // Meat Cleaver
  '12090', // Guts
  '12091', // Manual Dexterity
  '12092', // Overpower
  '12093', // Perception
];

/**
 * The modified reprints that play differently enough to be considered a card apart from the
 * original. The rules make no such distinction, this is our judgement. The others are treated as any
 * other reprint.
 */
export const significantModifiedReprints: readonly CardCode[] = [
  '12020', // Machete : +1 damage needs a success and exhausts it, so only once per round.
  '12090', // Guts : the performing investigator draws, so it supports others.
  '12091', // Manual Dexterity : the same.
  '12092', // Overpower : the same.
  '12093', // Perception : the same.
];

export function isModifiedReprint(card: Pick<Card, 'code'>): boolean {
  return modifiedReprints.includes(card.code);
}

export function isSignificantModifiedReprint(card: Pick<Card, 'code'>): boolean {
  return significantModifiedReprints.includes(card.code);
}
