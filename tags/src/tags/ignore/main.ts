import { TagBase } from "../../base.js";
import { SkillType } from "../../kohaku.js";

/**
 * You IGNORE an aspect of an effect, in those words: it still resolves, without that part for you
 * (Deny Existence). A drawn weakness sent back without resolving is lightly made the same (All In).
 * Cancelling is cancel-*; Diana Stanley takes either (c-cancel).
 */
export enum TagTypeIgnore {
  IgnoreDamage = "ignore-damage",
  IgnoreHorror = "ignore-horror",
  IgnoreLoseAction = "ignore-lose-action",
  IgnoreLoseResource = "ignore-lose-resource",
  IgnoreDiscardFromHand = "ignore-discard-from-hand",
  IgnoreUseInstead = "ignore-use-instead",
  IgnoreWeaknessDraw = "ignore-weakness-draw",
}

interface TagIgnoreBase extends TagBase {}

/** Ignore the "take damage" aspect of an effect (Deny Existence). */
export interface TagIgnoreDamage extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreDamage;
}

/** Ignore the "take horror" aspect of an effect (Deny Existence). */
export interface TagIgnoreHorror extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreHorror;
}

/** Ignore the "lose actions" aspect of an effect (Deny Existence). */
export interface TagIgnoreLoseAction extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreLoseAction;
}

/** Ignore the "lose resources" aspect of an effect (Deny Existence). */
export interface TagIgnoreLoseResource extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreLoseResource;
}

/** Ignore the "discard cards from your hand" aspect of an effect (Deny Existence). */
export interface TagIgnoreDiscardFromHand extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreDiscardFromHand;
}

/**
 * Ignore a FORCED stat substitution: "anytime a card effect requires you to use [willpower] instead of
 * [combat], you may ignore that aspect" (Empower Self). The inverse of stats-mod-use-instead. `stat` = the
 * stat being kept (the one the substitution would have replaced).
 */
export interface TagIgnoreUseInstead extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreUseInstead;
  stat?: SkillType;
}

/** A drawn weakness goes back without resolving (All In shuffles it into your deck). */
export interface TagIgnoreWeaknessDraw extends TagIgnoreBase {
  type: TagTypeIgnore.IgnoreWeaknessDraw;
}
