import type { Card } from './player-card.js';
import { CardType, Slot, productOrdering, productRepackaged } from '../game/index.js';
import { isRandomBasicWeakness, getCommitPower } from '../../utility/card/index.js';
import * as cardClass from '../../utility/cardClass/index.js';

export type SortingType =
  | 'position'
  | 'name'
  | 'class'
  | 'level'
  | 'type'
  | 'slot'
  | 'set'
  | 'cost'
  | 'commit-power'
  | 'type-special'
  | 'box-order';

/**
 * The order cards come out of a box, which also works with several products poured together:
 * - Investigators and their signature cards: set -> investigator -> position.
 * - Others: class -> level -> type (asset, event, skill) -> set -> position.
 * - Weaknesses: set -> position.
 * A bonded card follows the card it is bonded to.
 */
function boxOrder(cardA: Card, cardB: Card): number {
  const a = cardA.bondedTo ?? cardA;
  const b = cardB.bondedTo ?? cardB;
  const setOrder = productOrdering.indexOf(a.product) - productOrdering.indexOf(b.product);
  const positionOrder = a.position - b.position || cardA.position - cardB.position;

  const aIsInvestigator = a.cardType === CardType.Investigator;
  const bIsInvestigator = b.cardType === CardType.Investigator;
  const aIsRestricted = a.restrictions !== undefined && a.restrictions.investigator.length > 0;
  const bIsRestricted = b.restrictions !== undefined && b.restrictions.investigator.length > 0;
  const aIsInvestigatorOrRestricted = aIsInvestigator || aIsRestricted;
  const bIsInvestigatorOrRestricted = bIsInvestigator || bIsRestricted;
  if (aIsInvestigatorOrRestricted && !bIsInvestigatorOrRestricted) {
    return -1;
  }
  if (!aIsInvestigatorOrRestricted && bIsInvestigatorOrRestricted) {
    return 1;
  }
  if (aIsInvestigatorOrRestricted && bIsInvestigatorOrRestricted) {
    const aInvestigatorCode = aIsInvestigator ? a.code : a.restrictions!.investigator[0].code;
    const bInvestigatorCode = bIsInvestigator ? b.code : b.restrictions!.investigator[0].code;
    return setOrder || aInvestigatorCode.localeCompare(bInvestigatorCode) || positionOrder;
  }

  if (a.weakness !== undefined && b.weakness === undefined) {
    return 1;
  }
  if (a.weakness === undefined && b.weakness !== undefined) {
    return -1;
  }
  if (a.weakness !== undefined || b.weakness !== undefined) {
    return setOrder || positionOrder;
  }
  const classComparison = cardClass.classSlotsSorter(a.cardClass, b.cardClass);
  if (classComparison !== 0) {
    return classComparison;
  }
  const levelComparison = (a.xp ?? -1) - (b.xp ?? -1);
  if (levelComparison !== 0) {
    return levelComparison;
  }
  const typePriority = [CardType.Asset, CardType.Event, CardType.Skill];
  const typeComparison = typePriority.indexOf(a.cardType) - typePriority.indexOf(b.cardType);
  if (typeComparison !== 0) {
    return typeComparison;
  }
  return setOrder || positionOrder;
}

export function sorter(sortingType: SortingType, a: Card, b: Card): number {
  if (isRandomBasicWeakness(a) && !isRandomBasicWeakness(b)) {
    return 1;
  }
  if (isRandomBasicWeakness(b) && !isRandomBasicWeakness(a)) {
    return -1;
  }
  switch (sortingType) {
    case 'position': {
      // Positions only compare within a product.
      if (a.product !== b.product) {
        const aIndex = productOrdering.indexOf(a.product);
        const bIndex = productOrdering.indexOf(b.product);
        return aIndex - bIndex;
      }

      // A bonded card goes right behind the card it is bonded to.
      const aMain = a.bondedTo ?? a;
      const bMain = b.bondedTo ?? b;

      // Repackaged products kept their old numbers but come in another order.
      if (!productRepackaged.includes(a.product)) {
        return (
          aMain.position - bMain.position ||
          a.position - b.position ||
          a.code.localeCompare(b.code)
        );
      }
      return boxOrder(a, b);
    }
    case 'box-order':
      return boxOrder(a, b);
    case 'name':
      return a.name.localeCompare(b.name);
    case 'class': {
      const classSlots1 = a.cardClass;
      const classSlots2 = b.cardClass;
      return cardClass.classSlotsSorter(classSlots1, classSlots2);
    }
    case 'level':
      return (a.xp ?? -1) - (b.xp ?? -1);
    case 'type': {
      const priority = [
        CardType.Asset,
        CardType.Event,
        CardType.Skill,
        CardType.Enemy,
        CardType.Treachery,
      ];
      const aScore = priority.indexOf(a.cardType);
      const bScore = priority.indexOf(b.cardType);
      return aScore - bScore;
    }
    case 'type-special': {
      // Permanent assets first, weaknesses of any type last.
      const aIsPermanentAsset = a.cardType === CardType.Asset && a.permanent;
      const bIsPermanentAsset = b.cardType === CardType.Asset && b.permanent;
      const aIsWeakness = a.weakness !== undefined;
      const bIsWeakness = b.weakness !== undefined;
      if (aIsPermanentAsset && !bIsPermanentAsset) {
        return -1;
      }
      if (!aIsPermanentAsset && bIsPermanentAsset) {
        return 1;
      }
      if (aIsWeakness && !bIsWeakness) {
        return 1;
      }
      if (!aIsWeakness && bIsWeakness) {
        return -1;
      }
      const priority = [
        CardType.Asset,
        CardType.Event,
        CardType.Skill,
        CardType.Enemy,
        CardType.Treachery,
      ];
      const aScore = priority.indexOf(a.cardType);
      const bScore = priority.indexOf(b.cardType);
      return aScore - bScore;
    }
    case 'slot': {
      const aSlots = a.slots;
      const bSlots = b.slots;
      if (aSlots && bSlots) {
        const priority = [
          Slot.Hand,
          Slot.HandX2,
          Slot.Arcane,
          Slot.ArcaneX2,
          Slot.Ally,
          Slot.Accessory,
          Slot.Body,
          Slot.Tarot,
        ];
        for (let i = 0; i < Math.min(aSlots.length, bSlots.length); i++) {
          const aScore = priority.indexOf(aSlots[i]);
          const bScore = priority.indexOf(bSlots[i]);
          if (aScore !== bScore) {
            return aScore - bScore;
          }
        }
        return aSlots.length - bSlots.length;
      } else {
        if (aSlots === undefined && bSlots === undefined) {
          return 0;
        }
        if (aSlots !== undefined && bSlots === undefined) {
          return -1;
        }
        if (aSlots === undefined && bSlots !== undefined) {
          return 1;
        }
        return 0;
      }
    }
    case 'set': {
      const aIndex = productOrdering.indexOf(a.product);
      const bIndex = productOrdering.indexOf(b.product);
      return aIndex - bIndex;
    }
    case 'cost': {
      const aCost = a.cost === undefined || a.cost === null || a.cost === 'x' ? 999 : a.cost;
      const bCost = b.cost === undefined || b.cost === null || b.cost === 'x' ? 999 : b.cost;
      return aCost - bCost;
    }
    case 'commit-power':
      return getCommitPower(a) - getCommitPower(b);
  }
}
