import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeDamage {
  DamagePlus = "damage-plus",
  DamageInsteadRange = "damage-instead-range",
  DamageInsteadFailRange = "damage-instead-fail-range",
  DamageToInvestigator = "damage-to-investigator",
  HorrorToInvestigator = "horror-to-investigator",
  DamageRedirectAttack = "damage-redirect-attack",
  DamageSpread = "damage-spread",
  DamageRedirectOwnAttack = "damage-redirect-own-attack",
  DamageToEnemyYourLocation = "damage-to-enemy-your-location",
  DamageToEachEnemy = "damage-to-each-enemy",
  DamageToEnemyConnectingLocation = "damage-to-enemy-connecting-location",
  DamageToAttackingEnemy = "damage-to-attacking-enemy",
  DamageToEvadedEnemy = "damage-to-evaded-enemy",
  DamageToEngagedEnemy = "damage-to-engaged-enemy",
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

/** The horror twin of damage-to-investigator: "Deal 1 horror to an investigator … at your location"
 *  (Scroll of the Pharaohs), you included. */
export interface TagHorrorToInvestigator extends TagDamageBase {
  type: TagTypeDamage.HorrorToInvestigator;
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

/**
 * "Deal N damage to an enemy", in those words, not an attack's damage. Whether a test comes first is
 * not part of the tag: Testless (c-testless) works that out from the card's other tags.
 */
interface TagDamageToEnemyBase extends TagDamageBase {
  value: DynamicValue;
  /** Dealt as part of the card's OWN Fight ability (Storm of Spirits, Chainsaw), not beside it. */
  ownFight?: true;
}

/** Deal damage to an enemy at your location (Beat Cop). Pairs with location-your-enemy. */
export interface TagDamageToEnemyYourLocation extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToEnemyYourLocation;
}

/** Deal damage to each enemy at a location, or to several at once (Dynamite Blast, Stir the Pot). */
export interface TagDamageToEachEnemy extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToEachEnemy;
}

/** Deal damage to an enemy at a connecting location or farther away (Dynamite Blast, Long Shot). */
export interface TagDamageToEnemyConnectingLocation extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToEnemyConnectingLocation;
}

/**
 * Deal damage to the attacking enemy (Guard Dog). A card responding to an ATTACK takes this one even when
 * it engages the attacker first (Heroic Rescue, Hypnotic Gaze).
 */
export interface TagDamageToAttackingEnemy extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToAttackingEnemy;
}

/** Deal damage to the enemy you just evaded, only that one (Blinding Light). */
export interface TagDamageToEvadedEnemy extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToEvadedEnemy;
}

/**
 * Deal damage to an enemy engaged with you outside an attack: the one that just engaged you (Zoey's
 * Cross) or one you engage (Taunt (3), Mano a Mano). Each enemy at your location is damage-to-each-enemy.
 */
export interface TagDamageToEngagedEnemy extends TagDamageToEnemyBase {
  type: TagTypeDamage.DamageToEngagedEnemy;
}
