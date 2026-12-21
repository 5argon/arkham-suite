import { defineParameters, defineCategory } from "../define.ts";

const damageToEnemy = defineParameters({
  value: "amount",
  /** Dealt as part of the card's OWN Fight ability (Storm of Spirits, Chainsaw), not beside it. */
  "ownFight?": "yes",
});

export const enemies = defineCategory({
  enemy: {
    "enemy-does-not-ready": {},
    "enemy-cannot-move-into-location": {},
    "enemy-cannot-attack": {},
    "enemy-cannot-move": {},
    "enemy-exhaust": {},
    "enemy-non-elite-only": {},
    "enemy-elite-reduced-effect": {},
    "enemy-engage-none": {},
    "enemy-engage-not-with-you": {},
    "enemy-engage-with-another": {},
    "enemy-engage-with-you": {},
    "enemy-engage-target-engaged": {},
    "enemy-engage-disengage": {
      "withoutExhaust?": "yes",
      /** From EVERY enemy engaged with you at once (Elusive, Cat Burglar). */
      "fromAll?": "yes",
    },
    "enemy-engage-stay": {},
    "enemy-evade-multiple": {},
    "enemy-engage-with-you-multiple": {},
    "enemy-mitigation-discard": {},
    "enemy-mitigation-defeat": {},
    "enemy-mitigation-back-to-encounter-deck": {},
    "enemy-trait-restriction": {
      /** Such as "Monster". */
      trait: "text",
    },
    "enemy-non-weakness-only": {},
    "enemy-target-exhausted": {},
    "enemy-ignore-keyword": {
      /** Such as "Retaliate". */
      keyword: "text",
      /** The enemy LOSES the keyword for a while (Ofuda) instead of you ignoring it. */
      "loses?": "yes",
    },
    "enemy-target-attacking": {},
    "enemy-value-damage": {},
    "enemy-value-evade": {},
    "enemy-value-evade-reduction": {},
    "enemy-value-fight": {},
    "enemy-value-fight-reduction": {},
    "enemy-value-health-reduction": {},
    "enemy-value-horror": {},
    "enemy-value-remaining-health": { "comparison?": ["exact", "min", "max"], "value?": "number" },
    "enemy-value-health": {},
  },
  damage: {
    "damage-plus": { value: "amount", "attack?": ["any"] },
    "damage-instead-range": { from: "number", to: "number" },
    "damage-instead-fail-range": { from: "number", to: "number" },
    "damage-to-investigator": {
      value: "amount",
      /** Only your own investigator ("take 1 damage", Blur), which c-pvp leaves out. */
      "self?": "yes",
    },
    "damage-redirect-attack": {},
    "damage-spread": { value: "amount" },
    "damage-move-to-enemy": {},
    "damage-redirect-own-attack": {
      /** The attack is the card's own Fight ability (.45 Thompson), not one of another card (Oops!). */
      "ownFight?": "yes",
    },
    "damage-to-enemy-your-location": damageToEnemy,
    "damage-to-each-enemy": damageToEnemy,
    "damage-to-enemy-connecting-location": damageToEnemy,
    "damage-to-attacking-enemy": damageToEnemy,
    "damage-to-evaded-enemy": damageToEnemy,
    "damage-to-engaged-enemy": damageToEnemy,
  },
  horror: {
    "horror-to-investigator": { value: "amount", "self?": "yes" },
  },
});
