import { defineCompounds } from "../define.ts";

export const chaos = defineCompounds({
  "c-chaos-token-control": {
    tags: [
      "chaos-reveal-more",
      "chaos-reveal-another-instead",
      "chaos-reveal-sealed-instead",
      "chaos-ignore-effect",
      "chaos-ignore-modifier",
      "chaos-do-not-reveal",
      "chaos-change-modifier",
      "chaos-treat-token-as",
      "chaos-resolve-additional",
      "chaos-predict",
      "commit-after-reveal",
      "cancel-chaos",
      "chaos-seal-revealed",
      { type: "chaos-seal-token", where: { token: "any" } },
      // sealing a BAD token out of the bag (Seal of the Seventh Sign, The Chthonian Stone)
      { type: "chaos-seal-token", where: { token: "auto-fail" } },
      { type: "chaos-seal-token", where: { token: "skull" } },
      { type: "chaos-seal-token", where: { token: "cultist" } },
      { type: "chaos-seal-token", where: { token: "tablet" } },
      { type: "chaos-seal-token", where: { token: "elder-thing" } },
    ],
  },
  /** On arkham.life: Jacqueline Fine, who reveals and chooses chaos tokens. */
  "c-token-reveal": {
    tags: ["chaos-reveal-manual", "chaos-reveal-more"],
  },
  /** On arkham.life: Diana Stanley, and Agatha Crane, who wants chaos tokens ignored. */
  "c-ignore-token": {
    tags: [
      // choosing which token to resolve ignores the rest (Olive McBride)
      { type: "chaos-reveal-more", where: { choose: true } },
      "chaos-ignore-effect",
      "chaos-ignore-modifier",
    ],
  },
  /** On arkham.life: Agatha Crane, who seals chaos tokens. */
  "c-seal": {
    tags: [
      "chaos-seal-token",
      "chaos-seal-revealed",
      { type: "chaos-spend-sealed", unless: { implied: true } },
      "chaos-reveal-sealed-instead",
      { type: "timing-after-seal-cancel-ignore-token", where: { seal: true } },
    ],
  },
  /**
   * On arkham.life: Sister Mary, Kōhaku Narukami, who keeps bless and curse level, and the parallel
   * Father Mateo, who seals bless tokens.
   */
  "c-bless": {
    tags: [
      "chaos-bag-add-bless",
      "chaos-bag-remove-bless",
      "chaos-bag-replace",
      "chaos-bag-return-bless",
      { type: "chaos-seal-token", where: { token: "bless" } },
      { type: "chaos-reveal-token", where: { token: "bless" } },
      { type: "chaos-bag-count-condition", unless: { token: "curse" } },
    ],
  },
  /**
   * On arkham.life: Kōhaku Narukami, who keeps bless and curse level, and the parallel Jim Culver, who
   * replenishes a charge after a skull or curse token.
   */
  "c-curse": {
    tags: [
      "chaos-bag-add-curse",
      "chaos-bag-remove-curse",
      "chaos-bag-replace",
      "chaos-bag-return-curse",
      { type: "chaos-seal-token", where: { token: "curse" } },
      { type: "chaos-reveal-token", where: { token: "curse" } },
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
      "chaos-downside-fail",
    ],
  },
});
