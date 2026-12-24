import { defineParameters, defineCategory } from "../define.ts";

const chaosBag = defineParameters({
  value: "amount",
  /**
   * `"max"`: you choose how many, and `value` is the most ("up to 3", "1-3": Ríastrad, Scrimshaw Charm), or
   * any number with a dynamic value (Rite of Equilibrium's X). Left out when the card or the game sets the
   * amount (Deep Knowledge's 2, Signum Crucis's X).
   */
  "comparison?": ["max"],
});

/** The tokens with a symbol that cards name. */
const TOKENS = ["skull", "cultist", "tablet", "elder-thing", "auto-fail", "elder-sign", "bless", "curse"] as const;

export const chaos = defineCategory({
  chaos: {
    "chaos-bag-add-bless": chaosBag,
    "chaos-bag-remove-bless": chaosBag,
    "chaos-bag-return-bless": {},
    "chaos-bag-add-curse": chaosBag,
    "chaos-bag-remove-curse": chaosBag,
    "chaos-bag-return-curse": {},
    "chaos-bag-replace": { ...chaosBag, from: ["bless", "curse"], to: ["bless", "curse"] },
    "chaos-bag-count-condition": {
      /** Which tokens are counted; "both" when the bag's bless and curse tokens are compared. */
      token: ["bless", "curse", "both"],
    },
    "chaos-downside-damage": { value: "number" },
    "chaos-downside-horror": { value: "number" },
    "chaos-downside-action": { "value?": "number" },
    "chaos-downside-resource": { value: "number" },
    "chaos-downside-discard": {},
    "chaos-downside-fail": {},
    "chaos-do-not-reveal": {},
    "chaos-ignore-effect": {},
    "chaos-ignore-modifier": {},
    "chaos-change-modifier": { "treatAs?": "number" },
    "chaos-reveal-token": { token: { several: TOKENS } },
    "chaos-reveal-token-symbol": {
      /** The one symbol it leaves out ("a non-[elder_sign] chaos token with a symbol", Nkosi Mabati). */
      "except?": ["elder-sign", "auto-fail"],
      /** A symbol works against you (Mask of Silenus takes 1 horror). */
      "penalty?": "yes",
    },
    "chaos-reveal-token-modifier": { modifier: ["negative", "non-negative"] },
    "chaos-reveal-payoff": {},
    "chaos-reveal-before-effect": {},
    "chaos-reveal-manual": {},
    "chaos-reveal-more": {
      /**
       * You choose among the tokens revealed: which to resolve, ignoring the rest (Olive McBride, Dark
       * Prophecy), or which to cancel (Jacqueline Fine). Left out when the card says which (Katarina Sojka).
       */
      "choose?": "yes",
    },
    "chaos-reveal-another-instead": {},
    "chaos-reveal-sealed-instead": {},
    "chaos-treat-token-as": {
      to: [...TOKENS, "0"],
    },
    "chaos-resolve-additional": {
      /** The token whose effect it resolves on top of the others (Evanescent Ascension: your [elder_sign] effect). */
      token: TOKENS,
    },
    "chaos-predict": {},
    "chaos-seal-token": {
      /** `"any"` is a token of your choice, searched out of the bag. */
      token: { several: [...TOKENS, "0", "plus-1", "any"] },
    },
    "chaos-seal-revealed": {},
    "chaos-spend-sealed": {
      /** It takes tokens from cards in play, so sealed ones, without saying "seal" (A Watchful Peace). */
      "implied?": "yes",
    },
  },
});
