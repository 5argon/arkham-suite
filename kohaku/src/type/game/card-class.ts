/** Neutral is not a class in the rules. */
export enum CardClass {
  Guardian = 'guardian',
  Seeker = 'seeker',
  Rogue = 'rogue',
  Mystic = 'mystic',
  Survivor = 'survivor',
  Neutral = 'neutral',
}

export interface ClassSlots {
  /** Neutral for a card with no class. */
  class1: CardClass;
  class2?: CardClass;
  class3?: CardClass;
}

export function amountOfClasses(classSlots: ClassSlots | undefined): number {
  if (classSlots === undefined) {
    return 0;
  }
  let count = 1;
  if (classSlots.class2 !== undefined) {
    count++;
  }
  if (classSlots.class3 !== undefined) {
    count++;
  }
  return count;
}