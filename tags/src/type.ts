import type { BaseTag } from "./tags/index.ts";

export interface CardUpgrade {
  name: string;
  /** Its index among the card database's `customization_options`. */
  option: number;
  /** The checkboxes to mark, each costing 1 experience. */
  boxes: number;
  text: string;
}

/**
 * A card as the latest taboo list rewrites its text: the whole box again, not an edit of the printed
 * one. A consumer that counts taboo takes a card as both its printed self and this.
 */
export type CardTaboo = {
  /** The taboo list's note of the change, word for word ("This card now reads \"a non-[auto_fail]
   *  symbol\" instead of…"). A newer list with another note shows as a card to tag again. */
  change: string;
} & (
  | {
      /** The card's whole text as the change leaves it. */
      text: string;
      /** All its tags under the change, written as for printed text. */
      tags: BaseTag[];
      /** A customizable card's upgrades under the change, when it rewrites them; else the printed ones. */
      upgrades?: CardUpgrade[];
    }
  | {
      /** The change leaves every tag as it was (a cost, a limit, a reworded sentence). */
      same: true;
    }
);

/** The lowest level a customizable card has with this many boxes marked. */
export const levelOfBoxes = (boxes: number): number => Math.ceil(boxes / 2);

/**
 * `level`, `cardType` and `subtype` aren't tags. The scripts fill them from the card
 * database, to judge the tags by.
 */
export interface TaggedCard {
  code: string;
  name: string;
  text: string;
  /** Absent when it has none. */
  level?: number;
  cardType?: string;
  /** Weaknesses are never tagged, so their `tags` are empty. */
  subtype?: "weakness" | "basicweakness";
  /** A customizable card's upgrades. A tag one of them gives names it (`TagBase.upgrade`). */
  upgrades?: CardUpgrade[];
  tags: BaseTag[];
  /**
   * Why the card has no tag for something its text says, when no single tag can carry the reason (Versatile: deck
   * size and deckbuilding, which no tag says). Lint takes it as the reason for a warning about the whole card.
   */
  note?: string;
  /** The card under the latest taboo list's text change, when it has one. */
  taboo?: CardTaboo;
}

/** The tags of the card as the latest taboo list rewrites it; undefined when the change leaves them as they are,
 *  or there is none. */
export function tabooTagsOf(card: TaggedCard): BaseTag[] | undefined {
  const taboo = card.taboo;
  return taboo && !("same" in taboo) ? taboo.tags : undefined;
}
