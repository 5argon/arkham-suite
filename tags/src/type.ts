import { Tag } from "./tag-interface-union.js";

/** An upgrade of a customizable card's upgrade sheet. */
export interface CardUpgrade {
  name: string;
  /** Its index among the card database's `customization_options`. */
  option: number;
  /** The checkboxes to mark, each costing 1 experience. */
  boxes: number;
  text: string;
}

/** The lowest level a customizable card has with this many boxes marked. */
export const levelOfBoxes = (boxes: number): number => Math.ceil(boxes / 2);

/**
 * A card with its tags. `level` / `cardType` / `subtype` / `icons` are stat metadata (not tags) carried
 * alongside the text so tag authors can judge icon/level/type-aware tags; the ingress scripts
 * fill them from the resolved card database.
 */
export interface TaggedCard {
  code: string;
  name: string;
  text: string;
  /** Card level (XP), e.g. 0–5. Undefined for unleveled cards (e.g. weaknesses). */
  level?: number;
  /** Card type code: "asset" | "event" | "skill" | "investigator" | … */
  cardType?: string;
  /**
   * Set on weakness cards: "weakness" (signature and bonded weaknesses) or "basicweakness".
   * Weaknesses are never tagged — nobody picks one for what it does — so their `tags` are empty.
   */
  subtype?: "weakness" | "basicweakness";
  /** Printed commit/skill icons, one entry per icon, e.g. ["willpower","wild"]. */
  icons?: string[];
  /** A customizable card's upgrades. A tag one of them gives names it (`TagBase.upgrade`). */
  upgrades?: CardUpgrade[];
  tags: Tag[];
}

export type DynamicValue = number | "dynamic";
export type BoostValue = DynamicValue;

export enum TimingQualifier {
  Before = "before",
  When = "when",
  AtIf= "at/if",
  After = "after",
}
