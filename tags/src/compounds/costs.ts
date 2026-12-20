import { defineCompounds } from "../define.ts";

export const costs = defineCompounds({
  "c-exhausts": {
    tags: [
      "cost-action-exhaust-self",
      "cost-reaction-exhaust-self",
      "cost-free-exhaust-self",
    ],
  },
  "c-spend-resource": {
    tags: [
      "cost-free-spend-resource",
      "cost-reaction-spend-resource",
      "cost-action-spend-resource",
      "cost-commit-spend-resource",
    ],
  },
  "c-discard-self": {
    tags: [
      "cost-free-discard-self",
      "cost-reaction-discard-self",
      "cost-action-discard-self",
      { type: "action-activate-from-hand", where: { discardInstead: true } },
    ],
  },
  "c-self-harm-damage": {
    tags: [
      "cost-free-damage-self",
      "cost-reaction-damage-self",
      "cost-damage-self",
      "chaos-downside-damage",
    ],
  },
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
  "c-gain-resource": {
    tags: [
      { type: "gain-resource-you", unless: { refund: true } },
      "gain-resource-investigator",
    ],
  },
  "c-big-money": {
    tags: [
      "stats-mod-from-resource",
      { type: "condition-resource", where: { comparison: "min" } },
      // spends from your pool and gains it back (High Roller)
      { type: "gain-resource-you", where: { refund: true } },
    ],
  },
});
