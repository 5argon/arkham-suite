import { TagBase } from "../../base.js";

export enum TagTypeCustomizable {
  Customizable = "customizable",
}

/**
 * The card is CUSTOMIZABLE — it ships with an upgrade sheet whose checkboxes are
 * marked with experience to unlock added abilities (the Scarlet Keys system:
 * Runic Axe, Damning Testimony, Pocket Multi Tool, …). What an upgrade gives is tagged like
 * the printed text, naming the upgrade (`TagBase.upgrade`), which tells the level it takes.
 */
export interface TagCustomizable extends TagBase {
  type: TagTypeCustomizable.Customizable;
}
