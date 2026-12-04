import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeDamage {
  DamagePlus = "damage-plus",
  DamageInsteadRange = "damage-instead-range",
  DamageInsteadFailRange = "damage-instead-fail-range",
  DamageToInvestigator = "damage-to-investigator",
  DamageRedirectAttack = "damage-redirect-attack",
  DamageSpread = "damage-spread",
  DamageRedirectOwnAttack = "damage-redirect-own-attack",
}

interface TagDamageBase extends TagBase {}

/**
 * Deals MORE damage. `attack: "any"` when it adds to an attack (or other damage) that is not the card's
 * own — Vicious Blow, Marksmanship, Enchant Weapon, Hunter's Mark — and can go with any weapon.
 */
export interface TagDamagePlus extends TagDamageBase {
  type: TagTypeDamage.DamagePlus;
  value: DynamicValue;
  attack?: "any";
}

export interface TagDamageInsteadRange extends TagDamageBase {
  type: TagTypeDamage.DamageInsteadRange;
  from: number;
  to: number;
}

export interface TagDamageInsteadFailRange extends TagDamageBase {
  type: TagTypeDamage.DamageInsteadFailRange;
  from: number;
  to: number;
}

export interface TagDamageToInvestigator extends TagDamageBase {
  type: TagTypeDamage.DamageToInvestigator;
  value: DynamicValue;
}

/**
 * Redirect an attacking enemy's damage onto a DIFFERENT enemy
 * ("deal this attack's damage to a different enemy"). The "turn attacks on
 * enemies" control archetype. Distinct from DamageInsteadRange (margin-based
 * redirection of your own attack).
 */
export interface TagDamageRedirectAttack extends TagDamageBase {
  type: TagTypeDamage.DamageRedirectAttack;
}

/**
 * Assign/spread damage among MULTIPLE enemies at once (Flamethrower: "assign up
 * to 4 damage among enemies engaged with you"). A group-clear archetype. `value`
 * is the total spreadable amount ("dynamic" for X).
 */
export interface TagDamageSpread extends TagDamageBase {
  type: TagTypeDamage.DamageSpread;
  value: DynamicValue;
}

/**
 * Redirect the damage of YOUR OWN attack onto a different enemy — Oops! ("deal this
 * attack's damage to any enemy at your location" after a failed attack), .45 Thompson (5).
 * A fail-forward / splash finisher, NOT attack mitigation: that is damage-redirect-attack,
 * which turns an ENEMY's attack onto another enemy (Aquinnah).
 */
export interface TagDamageRedirectOwnAttack extends TagDamageBase {
  type: TagTypeDamage.DamageRedirectOwnAttack;
  /** The attack is the card's own Fight ability (.45 Thompson), not one of another card (Oops!). */
  ownFight?: true;
}
