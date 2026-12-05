import { TagBase } from "../../base.js";

export enum TagTypeLocationProperty {
  LocationClueExist = "location-clue-exist",
  LocationClueZero = "location-clue-zero",
  LocationEnemyZero = "location-enemy-zero",
  LocationEnemyExist = "location-enemy-exist",
  LocationIgnoreEffects = "location-ignore-effects",
}

interface TagLocationPropertyBase extends TagBase {}

export interface TagLocationPropertyClueExist extends TagLocationPropertyBase {
  type: TagTypeLocationProperty.LocationClueExist;
}

export interface TagLocationPropertyClueZero extends TagLocationPropertyBase {
  type: TagTypeLocationProperty.LocationClueZero;
}

export interface TagLocationPropertyEnemyZero extends TagLocationPropertyBase {
  type: TagTypeLocationProperty.LocationEnemyZero;
}

/**
 * Gates or scales on enemies at your location, the mirror of location-enemy-zero: "if there is an enemy
 * at your location" (Scene of the Crime, Fame), "for each enemy at your location" (Dial of Ancients), "a
 * location with an enemy" (On Their Heels, Trish Scarborough).
 */
export interface TagLocationPropertyEnemyExist extends TagLocationPropertyBase {
  type: TagTypeLocationProperty.LocationEnemyExist;
  /** An exhausted one ("if there is an exhausted enemy at your location", Forensic Kit, Clean Sneak). */
  exhausted?: true;
}

/**
 * Ignore effects/keywords on your location while acting there (Read the Signs:
 * "ignore any effect or keyword on your location which would trigger during
 * this investigation"). The location counterpart of enemy-ignore-keyword.
 */
export interface TagLocationIgnoreEffects extends TagLocationPropertyBase {
  type: TagTypeLocationProperty.LocationIgnoreEffects;
}
