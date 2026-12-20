import { defineCompounds } from "../define.ts";

export const costs = defineCompounds({
  /**
   * On arkham.life: "Ashcan" Pete, who readies an asset, and Charlie Kane, whose Bonnie Walsh readies an
   * Ally.
   */
  "c-exhausts": {
    tags: [
      "cost-action-exhaust-self",
      "cost-reaction-exhaust-self",
      "cost-free-exhaust-self",
      "cost-effect-exhaust-self",
    ],
  },
  "c-spend-resource": {
    tags: [
      "cost-free-spend-resource",
      "cost-reaction-spend-resource",
      "cost-action-spend-resource",
      "cost-commit-spend-resource",
      "cost-effect-spend-resource",
    ],
  },
  /** On arkham.life: William Yorick, who plays again what he discards. */
  "c-discard-self-cost": {
    tags: [
      "cost-free-discard-self",
      "cost-reaction-discard-self",
      "cost-action-discard-self",
      "cost-effect-discard-self",
      { type: "action-activate-from-hand", where: { discardInstead: true } },
    ],
  },
  /**
   * On arkham.life: Calvin Wright, who wants to get near defeat sooner, and Marie Lambeau, whose ability
   * answers damage placed on her.
   */
  "c-self-harm-damage": {
    tags: [
      "cost-free-damage-self",
      "cost-reaction-damage-self",
      "cost-damage-self",
      "chaos-downside-damage",
    ],
  },
  /**
   * On arkham.life: Agnes Baker and Carolyn Fern, whose abilities answer horror placed on them, and
   * Calvin Wright, who wants to get near defeat sooner.
   */
  "c-self-harm-horror": {
    tags: [
      "cost-free-horror-self",
      "cost-reaction-horror-self",
      "cost-horror-self",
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
      "cost-alternate-payment",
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
