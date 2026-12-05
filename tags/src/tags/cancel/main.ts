import { TagBase } from "../../base.js";

export enum TagTypeCancel {
  CancelAttack = "cancel-attack",
  CancelChaos = "cancel-chaos",
  CancelDamage = "cancel-damage",
  CancelEncounterDraw = "cancel-encounter-draw",
  CancelEncounterEffect = "cancel-encounter-effect",
  CancelHorror = "cancel-horror",
  CancelRevelation = "cancel-revelation",
  CancelFailedTestEffects = "cancel-failed-test-effects",
  CancelWeaknessDraw = "cancel-weakness-draw",
  CancelDoom = "cancel-doom",
  CancelOwnEffect = "cancel-own-effect",
}

/** Cancelling, in those words. Ignoring an aspect of an effect is ignore-* (Deny Existence). */
interface TagCancelBase extends TagBase {}

export interface TagCancelAttack extends TagCancelBase {
  type: TagTypeCancel.CancelAttack;
  /** The attack can be on another investigator: "when an enemy attacks an investigator at your location"
   *  (Dodge, Bulwark). Without it, only one on you (Quick Getaway, Trench Armor). */
  others?: true;
}

/** Cancel a CHAOS TOKEN, in those words. Ignoring one is chaos-ignore-*; chaos-resolve-choose. */
export interface TagCancelChaos extends TagCancelBase {
  type: TagTypeCancel.CancelChaos;
}

export interface TagCancelDamage extends TagCancelBase {
  type: TagTypeCancel.CancelDamage;
}

export interface TagCancelEncounterDraw extends TagCancelBase {
  type: TagTypeCancel.CancelEncounterDraw;
}

export interface TagCancelEncounterEffect extends TagCancelBase {
  type: TagTypeCancel.CancelEncounterEffect;
}

export interface TagCancelHorror extends TagCancelBase {
  type: TagTypeCancel.CancelHorror;
}

export interface TagCancelRevelation extends TagCancelBase {
  type: TagTypeCancel.CancelRevelation;
}

/** Cancel all effects/consequences of a (failed) skill test (e.g. Neither Rain nor Snow). */
export interface TagCancelFailedTestEffects extends TagCancelBase {
  type: TagTypeCancel.CancelFailedTestEffects;
}

/** Cancel a drawn weakness's effects (e.g. Ikiaq). Not resolving it (All In) is ignore-weakness-draw. */
export interface TagCancelWeaknessDraw extends TagCancelBase {
  type: TagTypeCancel.CancelWeaknessDraw;
}

/**
 * Cancel doom as it is placed. `target` says on what: "scenario-card" any scenario card, the agenda
 * among them (Fortune or Fate), "enemy" an enemy (Tidal Memento).
 */
export interface TagCancelDoom extends TagCancelBase {
  type: TagTypeCancel.CancelDoom;
  target: "scenario-card" | "enemy";
}

/**
 * Cancel an effect of one of YOUR OWN cards — Eldritch Inspiration cancelling what a symbol on a
 * Mystic card would trigger. The token itself still counts, so it is not cancel-chaos.
 */
export interface TagCancelOwnEffect extends TagCancelBase {
  type: TagTypeCancel.CancelOwnEffect;
}
