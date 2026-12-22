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
    "buff-asset-health": { value: "number" },
    "buff-asset-sanity": { value: "number" },
    "buff-cannot-attack-you": {},
    "buff-cannot-engage-you": {},
    "buff-investigator-health": buffInvestigatorStats,
    "buff-investigator-sanity": buffInvestigatorStats,
  },
  tank: {
    "tank-redirect-attack": {},
    "tank-redirect-encounter": {},
    "tank-redirect-damage-horror": {},
    "tank-move-damage-horror": { "scope?": ["cross-investigator", "self", "offload"] },
  },
  cancel: {
    "cancel-attack": {
      /**
       * The attack can be on another investigator: "when an enemy attacks an investigator at your location"
       * (Dodge, Bulwark). Without it, only one on you (Quick Getaway, Trench Armor).
       */
      "others?": "yes",
    },
    "cancel-chaos": {},
    "cancel-damage": {},
    "cancel-encounter-draw": {},
    "cancel-encounter-effect": {},
    "cancel-horror": {},
    "cancel-revelation": {},
    "cancel-failed-test-effects": {},
    "cancel-weakness-draw": {},
    "cancel-doom": { target: ["scenario-card", "enemy"] },
    "cancel-own-effect": {},
  },
  ignore: {
    "ignore-damage": {},
    "ignore-horror": {},
    "ignore-lose-action": {},
    "ignore-lose-resource": {},
    "ignore-discard-from-hand": {},
    "ignore-use-instead-of": { "stat?": "skill" },
    "ignore-weakness-draw": {},
  },
  defeat: {
    "defeat-self": {},
  },
});
