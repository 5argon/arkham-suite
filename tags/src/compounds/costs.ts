import { defineCompounds } from "../define.ts";

export const costs = defineCompounds({
  /**
   * On arkham.life: "Ashcan" Pete, who readies an asset, and Charlie Kane, whose Bonnie Walsh readies an
   * Ally.
   */
  "c-cost-exhaust-self": {
    tags: [
      "cost-action-exhaust-self",
      "cost-reaction-exhaust-self",
      "cost-free-exhaust-self",
      "cost-effect-exhaust-self",
    ],
  },
  "c-cost-spend-resource": {
    tags: [
      "cost-free-spend-resource",
      "cost-reaction-spend-resource",
      "cost-action-spend-resource",
      "cost-commit-spend-resource",
      "cost-effect-spend-resource",
    ],
  },
  /** Each uses type spent at any timing, as `c-cost-spend-resource` is for resources. */
  "c-cost-spend-charge": {
    tags: ["cost-action-spend-charge", "cost-free-spend-charge", "cost-reaction-spend-charge", "cost-effect-spend-charge"],
  },
  "c-cost-spend-ammo": {
    tags: ["cost-action-spend-ammo", "cost-reaction-spend-ammo"],
  },
  "c-cost-spend-secret": {
    tags: ["cost-action-spend-secret", "cost-free-spend-secret", "cost-reaction-spend-secret", "cost-effect-spend-secret", "cost-play-spend-secret"],
  },
  "c-cost-spend-supply": {
    tags: ["cost-action-spend-supply", "cost-free-spend-supply", "cost-reaction-spend-supply"],
  },
  /** On arkham.life: William Yorick, who plays again what he discards. */
  "c-cost-discard-self": {
    tags: [
      "cost-free-discard-self",
      "cost-reaction-discard-self",
      "cost-action-discard-self",
      "cost-effect-discard-self",
      { type: "action-trigger-from-hand", where: { discardInstead: true } },
    ],
  },
  /**
   * On arkham.life: Calvin Wright, who wants to get near defeat sooner, and Marie Lambeau, whose ability
   * answers damage placed on her.
   */
  "c-self-damage": {
    tags: [
      "cost-free-self-damage",
      "cost-reaction-self-damage",
      "cost-self-damage",
      "chaos-downside-damage",
      // a penalty your own card deals you (Blur on a success by 0)
      { type: "deal-damage-investigator", where: { self: true } },
    ],
  },
  /**
   * On arkham.life: Agnes Baker and Carolyn Fern, whose abilities answer horror placed on them, and
   * Calvin Wright, who wants to get near defeat sooner.
   */
  "c-self-horror": {
    tags: [
      "cost-free-self-horror",
      "cost-reaction-self-horror",
      "cost-self-horror",
      "chaos-downside-horror",
    ],
  },
  "c-economy": {
    tags: [
      // a refund of what the card spent is no income (High Roller)
      { type: "gain-resource-you", unless: { refund: true } },
      "gain-resource-investigator",
      "gain-resource-move-investigator",
      "cost-discount",
      // a play at no cost of only itself or its copy makes nothing else cheaper (Easy Mark)
      { type: "play-area-play-ignoring-cost", unless: { self: true } },
      "cost-pay-for",
    ],
  },
  /** On arkham.life: "Skids" O'Toole and Bob Jenkins, who want income. */
  "c-gain-resource": {
    tags: [
      { type: "gain-resource-you", unless: { refund: true } },
      "gain-resource-investigator",
    ],
  },
  /**
   * On arkham.life: Jenny Barnes, whose elder sign counts her resources, and Preston Fairmont, whose
   * gains go to Family Inheritance.
   */
  "c-big-money": {
    tags: [
      "stats-mod-from-resource",
      { type: "condition-resource", where: { comparison: "min" } },
      // spends from your pool and gains it back (High Roller)
      { type: "gain-resource-you", where: { refund: true } },
    ],
  },
});
