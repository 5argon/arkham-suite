import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeChaosBag {
  ChaosBagAddBless = "chaos-bag-add-bless",
  ChaosBagAddCurse = "chaos-bag-add-curse",
  ChaosBagRemoveBless = "chaos-bag-remove-bless",
  ChaosBagRemoveCurse = "chaos-bag-remove-curse",
  ChaosBagReplace = "chaos-bag-replace",
}

interface TagChaosBagBase extends TagBase {
  value: DynamicValue;
  /**
   * `"max"`: you choose how many, and `value` is the most ("up to 3", "1-3": Ríastrad, Scrimshaw
   * Charm), or any number with a dynamic value (Rite of Equilibrium's X). Left out when the card or
   * the game sets the amount (Deep Knowledge's 2, Signum Crucis's X).
   */
  comparison?: "max";
}

export interface TagChaosBagAddBless extends TagChaosBagBase {
  type: TagTypeChaosBag.ChaosBagAddBless;
}

export interface TagChaosBagAddCurse extends TagChaosBagBase {
  type: TagTypeChaosBag.ChaosBagAddCurse;
}

export interface TagChaosBagRemoveBless extends TagChaosBagBase {
  type: TagTypeChaosBag.ChaosBagRemoveBless;
}

export interface TagChaosBagRemoveCurse extends TagChaosBagBase {
  type: TagTypeChaosBag.ChaosBagRemoveCurse;
}

export interface TagChaosBagReplace extends TagChaosBagBase {
  type: TagTypeChaosBag.ChaosBagReplace;
  from: "bless" | "curse";
  to: "bless" | "curse";
}
