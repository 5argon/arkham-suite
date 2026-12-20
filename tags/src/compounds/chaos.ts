import { defineCompounds } from "../define.ts";

export const chaos = defineCompounds({
  "c-chaos-token-control": {
    tags: [
      "chaos-reveal-more",
      "chaos-reveal-another-instead",
      "chaos-reveal-sealed-instead",
      "chaos-resolve-choose",
      "chaos-ignore-effect",
      "chaos-ignore-modifier",
      "chaos-do-not-reveal",
      "chaos-modifier",
      "chaos-treat-token-as",
      "chaos-resolve-additional",
      "chaos-predict",
      "cancel-chaos",
      "chaos-seal-revealed",
      "chaos-seal-token-any",
      // sealing a BAD token out of the bag (Seal of the Seventh Sign, The Chthonian Stone)
      "chaos-seal-token-auto-fail",
      "chaos-seal-token-skull",
      "chaos-seal-token-cultist",
      "chaos-seal-token-tablet",
      "chaos-seal-token-elder-thing",
    ],
  },
  "c-token-reveal": {
    tags: ["chaos-reveal-manual", "chaos-reveal-more"],
  },
  "c-ignore-token": {
    tags: [
      "chaos-resolve-choose",
      "chaos-ignore-effect",
      "chaos-ignore-modifier",
    ],
  },
  "c-seal": {
    tags: [
      "chaos-seal-token-0",
      "chaos-seal-token-plus-1",
      "chaos-seal-token-any",
      "chaos-seal-token-auto-fail",
      "chaos-seal-token-cultist",
      "chaos-seal-token-elder-sign",
      "chaos-seal-token-elder-thing",
      "chaos-seal-token-skull",
      "chaos-seal-token-tablet",
      "chaos-seal-token-bless",
      "chaos-seal-token-curse",
      "chaos-seal-revealed",
      { type: "chaos-spend-sealed", unless: { implied: true } },
      "chaos-reveal-sealed-instead",
      { type: "timing-after-seal-cancel-ignore-token", where: { seal: true } },
    ],
  },
  "c-bless": {
    tags: [
      "chaos-bag-add-bless",
      "chaos-bag-remove-bless",
      "chaos-bag-replace",
      "chaos-seal-token-bless",
      "chaos-reveal-token-bless",
      { type: "chaos-bag-count-condition", unless: { token: "curse" } },
    ],
  },
  "c-curse": {
    tags: [
      "chaos-bag-add-curse",
      "chaos-bag-remove-curse",
      "chaos-bag-replace",
      "chaos-seal-token-curse",
      "chaos-reveal-token-curse",
      { type: "chaos-bag-count-condition", unless: { token: "bless" } },
    ],
  },
  "c-chaos-token-downside": {
    tags: [
      "chaos-downside-damage",
      "chaos-downside-horror",
      "chaos-downside-resource",
      "chaos-downside-action",
      "chaos-downside-discard",
    ],
  },
});
