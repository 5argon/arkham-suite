import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeCostOther {
  CostDamageSelf = "cost-damage-self",
  CostHorrorSelf = "cost-horror-self",
  CostDiscardCard = "cost-discard-card",
  CostAddDoomSelf = "cost-add-doom-self",
  CostAlternatePayment = "cost-alternate-payment",
  CostPlaySpendAction = "cost-play-spend-action",
  CostPlayExhaustSelf = "cost-play-exhaust-self",
  CostPlaySpendSecret = "cost-play-spend-secret",
  CostCommitSpendResource = "cost-commit-spend-resource",
}

interface TagCostOtherBase extends TagBase {}

export interface TagCostDamageSelf extends TagCostOtherBase {
  type: TagTypeCostOther.CostDamageSelf;
}

/**
 * Take horror on yourself as a flat cost of the card's effect, NOT tied to a [free]/
 * [reaction] triggered-ability icon — e.g. Ward of Protection ("Cancel … you take 1
 * horror"). The horror twin of cost-damage-self; feeds the Self-Harm (horror) archetype.
 */
export interface TagCostHorrorSelf extends TagCostOtherBase {
  type: TagTypeCostOther.CostHorrorSelf;
}

/**
 * Discard OTHER cards as a cost, whatever the ability's icon — from your hand ([action] Archaic
 * Glyphs, [fast] "Ashcan" Pete, [reaction] Wendy Adams) or an asset you control (Sacrifice,
 * Summoned Servitor). Discarding THIS card is cost-*-discard-self instead.
 */
export interface TagCostDiscardCard extends TagCostOtherBase {
  type: TagTypeCostOther.CostDiscardCard;
  /** Where the discarded cards come from: "from your hand" (Cornered), "an asset you control" (Sacrifice,
   *  Explosive Ward's arcane slots), or "from your hand or play area" (Act of Desperation). */
  from: "hand" | "play" | "either";
  /** The discard is up to you, "You may discard" (Uncage the Soul): the card works without it. */
  optional?: true;
  /** It exiles the card instead of discarding it, "Exile a level 0-5 card in your hand" (Burn After
   *  Reading): nothing that answers a discard sees it. */
  exile?: true;
}

/**
 * "Power at the price of doom": place doom on a card you control as an
 * activation cost. Distinct from the generic DoomAdd (to the agenda).
 */
export interface TagCostAddDoomSelf extends TagCostOtherBase {
  type: TagTypeCostOther.CostAddDoomSelf;
  value: number;
}

/**
 * Resources ON this card may be spent to pay for cards of given traits — the
 * EOTE savings-wallet family (Prophetic, Sleuth, Bruiser, Crafty, Antiquary,
 * Schoffner's Catalogue). `traits` = which cards the wallet pays for.
 */
export interface TagCostAlternatePayment extends TagCostOtherBase {
  type: TagTypeCostOther.CostAlternatePayment;
  traits?: string[];
}

/**
 * "Double" (FHV keyword): as an ADDITIONAL COST TO PLAY this card, spend an
 * action — a play cost, not an ability cost (11 FHV members). Distinct from the
 * cost-*-spend families (which are triggered-ability costs before a colon).
 */
export interface TagCostPlaySpendAction extends TagCostOtherBase {
  type: TagTypeCostOther.CostPlaySpendAction;
}

/** As an additional cost to play a card, exhaust this card (Dayana Esperence playing her attached
 *  event). A play cost, not an ability's, so Exhausts leaves it out. */
export interface TagCostPlayExhaustSelf extends TagCostOtherBase {
  type: TagTypeCostOther.CostPlayExhaustSelf;
}

/** As an additional cost to play a card, spend a secret from this card (Dayana Esperence). */
export interface TagCostPlaySpendSecret extends TagCostOtherBase {
  type: TagTypeCostOther.CostPlaySpendSecret;
}

/**
 * As an ADDITIONAL COST TO COMMIT this card to a skill test, spend resources from your pool ("Watch
 * this!": "spend up to 3 resources"). A commit cost, not an ability cost: the cost-*-spend-resource
 * families are costs before a colon.
 */
export interface TagCostCommitSpendResource extends TagCostOtherBase {
  type: TagTypeCostOther.CostCommitSpendResource;
  /** How many resources it spends, as on cost-*-spend-resource: "up to 3" is 3 with comparison "max". */
  value: DynamicValue;
  comparison?: "max";
}
