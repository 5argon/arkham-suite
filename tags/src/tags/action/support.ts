import { TagBase } from "../../base.js";

export enum TagTypeActionSupport {
  ActionSupportParley = "action-support-parley",
}

interface TagActionSupportBase extends TagBase {}

/**
 * Works with PARLEYS without being one: a bonus while parleying (Fine Clothes, On the Beat), a trigger on
 * one (Snitch, British Bull Dog) or playing parley events again (Eldritch Tongue). The card's own parley is
 * action-bold-parley.
 */
export interface TagActionSupportParley extends TagActionSupportBase {
  type: TagTypeActionSupport.ActionSupportParley;
}
