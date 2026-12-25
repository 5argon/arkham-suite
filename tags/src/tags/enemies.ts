import { defineParameters, defineCategory } from "../define.ts";

const damageToEnemy = defineParameters({
  value: "amount",
  /** Dealt as part of the card's OWN Fight ability (Storm of Spirits, Chainsaw), not beside it. */
  "ownFight?": "yes",
  /**
   * The most damage one enemy can take from the card's attack and this damage together, when the card can hit the
   * same enemy with both: Cosmic Flame (5) 3. As on action-additional-attack.
   */
  "totalDamage?": "amount",
});

export const enemies = defineCategory({
  enemy: {
    "enemy-exhaust": {},
    "enemy-does-not-ready": {},
    "enemy-evade-multiple": {},
    "enemy-ignore-keyword": {
      /** Such as "Retaliate". */
      keyword: "text",
      /** The enemy LOSES the keyword for a while (Ofuda) instead of you ignoring it. */
      "loses?": "yes",
    },
    "enemy-gain-alert": {},
    "enemy-gain-aloof": {},
    "enemy-gain-retaliate": {},
    "enemy-cannot-attack": {},
    "enemy-cannot-move": {},
    "enemy-cannot-move-into-location": {},
    "enemy-engage-with-you": {},
    "enemy-engage-with-you-multiple": {},
    "enemy-engage-stay": {},
    "enemy-engage-disengage": {
      "withoutExhaust?": "yes",
      /** From EVERY enemy engaged with you at once (Elusive, Cat Burglar). */
      "fromAll?": "yes",
    },
    "enemy-engage-none": {},
    "enemy-mitigation-defeat": {},
    "enemy-mitigation-discard": {},
    "enemy-mitigation-back-to-encounter-deck": {},
    "enemy-value-fight": {},
    "enemy-value-fight-reduction": {},
    "enemy-value-health": {},
    "enemy-value-remaining-health": { "comparison?": ["exact", "min", "max"], "value?": "number" },
    "enemy-value-health-reduction": {},
    "enemy-value-evade": {},
    "enemy-value-evade-reduction": {},
    "enemy-value-damage": {},
    "enemy-value-horror": {},
  },
  damage: {
    "damage-plus": { value: "amount", "attack?": ["any"] },
    "damage-spread": { value: "amount" },
    "damage-instead-range": { from: "number", to: "number" },
    "damage-instead-fail-range": { from: "number", to: "number" },
    "damage-redirect-attack": {},
    "damage-redirect-own-attack": {
      /** The attack is the card's own Fight ability (.45 Thompson), not one of another card (Oops!). */
      "ownFight?": "yes",
    },
    "damage-move-to-enemy": {},
    "damage-to-engaged-enemy": damageToEnemy,
    "damage-to-attacking-enemy": damageToEnemy,
    "damage-to-evaded-enemy": damageToEnemy,
    "damage-to-enemy-your-location": damageToEnemy,
    "damage-to-enemy-connecting-location": damageToEnemy,
    "damage-to-each-enemy": damageToEnemy,
  },
});
