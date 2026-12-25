import { defineParameters, defineCategory } from "../define.ts";

const buffInvestigatorStats = defineParameters({
  /** The amount raised; "dynamic" when it scales (parallel Daisy: +1 sanity per Tome). */
  value: "amount",
});

export const protection = defineCategory({
  heal: {
    "heal-damage-you": { value: "amount" },
    "heal-damage-investigator": { value: "amount" },
    "heal-damage-ally": {
      value: "amount",
      /**
       * Only an Ally you control, "an [[Ally]] asset you control" (Extra Rations): no help to another
       * investigator.
       */
      "yours?": "yes",
    },
    "heal-damage-self": { value: "amount" },
    "heal-horror-you": { value: "amount" },
    "heal-horror-investigator": { value: "amount" },
    "heal-horror-ally": {
      value: "amount",
      /**
       * Only cards you control, "from among cards you control" (Unflappable): no help to another
       * investigator.
       */
      "yours?": "yes",
    },
    "heal-horror-self": { value: "amount" },
    "heal-plus": {
      value: "amount",
      /** What the other effect heals more of. */
      kind: { several: ["damage", "horror"] },
    },
  },
  deal: {
    "deal-damage-investigator": {
      value: "amount",
      /** Only your own investigator ("take 1 damage", Blur), which c-pvp leaves out. */
      "self?": "yes",
    },
    "deal-horror-investigator": { value: "amount", "self?": "yes" },
  },
  buff: {
    "buff-investigator-health": buffInvestigatorStats,
    "buff-investigator-sanity": buffInvestigatorStats,
    "buff-asset-health": { value: "number" },
    "buff-asset-sanity": { value: "number" },
    "buff-cannot-attack-you": {},
    "buff-cannot-engage-you": {},
  },
  tank: {
    "tank-redirect-attack": {},
    "tank-redirect-encounter": {},
    "tank-redirect-damage-horror": {},
    "tank-move-damage-horror": { "scope?": ["cross-investigator", "self", "offload"] },
  },
  cancel: {
    "cancel-damage": {},
    "cancel-horror": {},
    "cancel-attack": {
      /**
       * The attack can be on another investigator: "when an enemy attacks an investigator at your location"
       * (Dodge, Bulwark). Without it, only one on you (Quick Getaway, Trench Armor).
       */
      "others?": "yes",
    },
    "cancel-revelation": {
      /**
       * The treachery can be another investigator's: "when an investigator at your location draws" (A Test of
       * Will), "when any investigator draws" ("Fool me once..."). Without it, only one you draw (Ward of Protection).
       */
      "others?": "yes",
    },
    "cancel-encounter-draw": {},
    "cancel-encounter-effect": {
      /** The encounter card can be another investigator's (Dark Insight, Foresight). */
      "others?": "yes",
    },
    "cancel-weakness-draw": {},
    "cancel-chaos": {},
    "cancel-failed-test-effects": {},
    "cancel-own-effect": {},
  },
  ignore: {
    "ignore-damage": {},
    "ignore-horror": {},
    "ignore-lose-action": {},
    "ignore-lose-resource": {},
    "ignore-discard-from-hand": {},
    "ignore-use-instead-of": { "stat?": "skill" },
  },
  eliminate: {
    "eliminate-self": {
      /**
       * How you are eliminated, in the card's words: "You are defeated" ("I'll see you in hell!") or "Resign"
       * ("I'm outta here!").
       */
      by: ["defeat", "resign"],
    },
  },
});
