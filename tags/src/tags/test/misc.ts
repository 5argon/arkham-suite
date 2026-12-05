import { TagBase } from "../../base.js";

export enum TagTypeTestMisc {
  TestYouPerform = "test-you-perform",
  TestOnTreachery = "test-on-treachery",
}

interface TagTestMiscBase extends TagBase {}

export interface TagTestYouPerform extends TagTestMiscBase {
  type: TagTypeTestMisc.TestYouPerform;
  /** Only a test of that action: "during the next fight action you perform" (Snipe). */
  action?: "fight" | "evade" | "investigate";
}

/**
 * A skill test on a treachery, or during a revelation effect: a bonus for it (Tooth of Eztli, Tennessee
 * Sour Mash, "Let me handle this!"), a way through it (Pnakotic Manuscripts), or what passing it does
 * (The Eye of Truth). A skill test "on an encounter card" is one too, a treachery being an encounter
 * card (Grizzled, Ruth Westmacott), even where it also takes in fighting and evading.
 */
export interface TagTestOnTreachery extends TagTestMiscBase {
  type: TagTypeTestMisc.TestOnTreachery;
  /** "After you succeed at a test on a treachery": a reward for having passed it (Holy Rosary). */
  after?: true;
}
