import { defineParameters, defineTopic } from "../define.ts";

const chaosBag = defineParameters({
  value: "amount",
  /**
   * `"max"`: you choose how many, and `value` is the most ("up to 3", "1-3": Ríastrad, Scrimshaw Charm), or
   * any number with a dynamic value (Rite of Equilibrium's X). Left out when the card or the game sets the
   * amount (Deep Knowledge's 2, Signum Crucis's X).
   */
  "comparison?": ["max"],
});

export const chaos = defineTopic({
  chaos: {
    "chaos-bag-add-bless": chaosBag,
    "chaos-bag-add-curse": chaosBag,
    "chaos-bag-remove-bless": chaosBag,
    "chaos-bag-remove-curse": chaosBag,
    "chaos-bag-replace": { ...chaosBag, from: ["bless", "curse"], to: ["bless", "curse"] },
    "chaos-downside-damage": { value: "number" },
    "chaos-downside-horror": { value: "number" },
    "chaos-downside-resource": { value: "number" },
    "chaos-downside-action": { "value?": "number" },
    "chaos-downside-discard": {},
    "chaos-do-not-reveal": {},
    "chaos-ignore-effect": {},
    "chaos-ignore-modifier": {},
    "chaos-modifier": { "treatAs?": "number" },
    "chaos-resolve-choose": {},
    "chaos-reveal-before-effect": {},
    "chaos-treat-token-as": {
      to: ["0", "bless", "curse", "skull", "elder-sign", "auto-fail", "cultist", "tablet", "elder-thing"],
    },
    "chaos-resolve-additional": {
      /**
       * The token whose effect it resolves on top of the others, when it names one (Evanescent Ascension:
       * your [elder_sign] effect).
       */
      "token?": ["bless", "curse", "skull", "elder-sign", "auto-fail", "cultist", "tablet", "elder-thing"],
    },
    "chaos-symbol-payoff": {},
    "chaos-predict": {},
    "chaos-reveal-token-auto-fail": {},
    "chaos-reveal-token-bless": {},
    "chaos-reveal-token-cultist": {},
    "chaos-reveal-token-curse": {},
    "chaos-reveal-token-elder-sign": {},
    "chaos-reveal-token-elder-thing": {},
    "chaos-reveal-token-skull": {},
    "chaos-reveal-token-tablet": {},
    "chaos-reveal-token-symbol": {
      /** The one symbol it leaves out ("a non-[elder_sign] chaos token with a symbol", Nkosi Mabati). */
      "except?": ["elder-sign", "auto-fail"],
      /** A symbol works against you (Mask of Silenus takes 1 horror). */
      "penalty?": "yes",
    },
    "chaos-reveal-token-modifier": { modifier: ["negative", "non-negative"] },
    "chaos-reveal-more": {},
    "chaos-reveal-manual": {},
    "chaos-reveal-another-instead": {},
    "chaos-reveal-sealed-instead": {},
    "chaos-seal-token-0": {},
    "chaos-seal-token-plus-1": {},
    "chaos-seal-token-any": {},
    "chaos-seal-token-auto-fail": {},
    "chaos-seal-token-cultist": {},
    "chaos-seal-token-elder-sign": {},
    "chaos-seal-token-elder-thing": {},
    "chaos-seal-token-skull": {},
    "chaos-seal-token-tablet": {},
    "chaos-seal-token-bless": {},
    "chaos-seal-token-curse": {},
    "chaos-seal-revealed": {},
    "chaos-recycle-token": {},
    "chaos-spend-sealed": {
      /** It takes tokens from cards in play, so sealed ones, without saying "seal" (A Watchful Peace). */
      "implied?": "yes",
    },
    "chaos-bag-count-condition": {
      /** Which tokens are counted; "both" when the bag's bless and curse tokens are compared. */
      token: ["bless", "curse", "both"],
    },
  },
});
