import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeCostAction {
  CostActionDiscardSelf = "cost-action-discard-self",
  CostActionExhaustSelf = "cost-action-exhaust-self",
  CostActionMultiple = "cost-action-multiple",
  CostActionSpendResource = "cost-action-spend-resource",
  CostActionSpendSecret = "cost-action-spend-secret",
  CostActionSpendCharge = "cost-action-spend-charge",
  CostActionSpendAmmo = "cost-action-spend-ammo",
  CostActionSpendSupply = "cost-action-spend-supply",
}

interface TagCostActionBase extends TagBase {}

export interface TagCostActionDiscardSelf extends TagCostActionBase {
  type: TagTypeCostAction.CostActionDiscardSelf;
}

export interface TagCostActionExhaustSelf extends TagCostActionBase {
  type: TagTypeCostAction.CostActionExhaustSelf;
}

export interface TagCostActionMultiple extends TagCostActionBase {
  type: TagTypeCostAction.CostActionMultiple;
}

export interface TagCostActionSpendResource extends TagCostActionBase {
  type: TagTypeCostAction.CostActionSpendResource;
  /** Where the spent resources live: pool (omit, default), the card's own uses ("card"), or pool-or-card ("either"). */
  source?: "card" | "either";
  /**
   * How many resources one use spends: 2 for "Spend 2 resources". With comparison "max" you choose
   * how many, up to it ("up to 3", "1-5": Dalkura), or any number with a dynamic value (Lola
   * Santiago's X). A dynamic value without it is set by the game (Alton O'Connell's X is the shroud).
   */
  value: DynamicValue;
  comparison?: "max";
}

/**
 * An [action]-activated ability that spends a secret (parallel to
 * CostActionSpendResource and CostFreeSpendSecret).
 */
export interface TagCostActionSpendSecret extends TagCostActionBase {
  type: TagTypeCostAction.CostActionSpendSecret;
}

/** [action] ability whose cost is spending a CHARGE use-token from this card's own pool. Ammo firearms use cost-action-spend-ammo instead. */
export interface TagCostActionSpendCharge extends TagCostActionBase {
  type: TagTypeCostAction.CostActionSpendCharge;
}

/** [action] ability whose cost is spending an AMMO use-token from this card's own pool (every 'spend 1 ammo: Fight' firearm). */
export interface TagCostActionSpendAmmo extends TagCostActionBase {
  type: TagTypeCostAction.CostActionSpendAmmo;
}

/** [action] ability whose cost is spending a supply use-token from this card's pool. */
export interface TagCostActionSpendSupply extends TagCostActionBase {
  type: TagTypeCostAction.CostActionSpendSupply;
}
