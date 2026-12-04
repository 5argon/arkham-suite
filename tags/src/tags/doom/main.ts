import { TagBase } from "../../base.js";

export enum TagTypeDoom {
  DoomAdd = "doom-add",
  DoomCheck = "doom-check",
  DoomRemove = "doom-remove",
  DoomPreventAdvance = "doom-prevent-advance",
  DoomMove = "doom-move",
}

interface TagDoomBase extends TagBase {}

/**
 * Places doom. `target` says WHERE: "own-card" is the Marie/Amina archetype (doom on an
 * asset or investigator you control — Arcane Initiate, Ghastly Possession), "agenda" puts it
 * on the current agenda (Fickle Fortune), "enemy" on an enemy (Whispers of Doom, String of
 * Curses). Every target feeds the Doom Adding compound.
 */
export interface TagDoomAdd extends TagDoomBase {
  type: TagTypeDoom.DoomAdd;
  target?: "own-card" | "agenda" | "enemy";
}

export interface TagDoomCheck extends TagDoomBase {
  type: TagTypeDoom.DoomCheck;
}

/**
 * Takes doom off. `from` says WHERE: "own-card" is the cleanup side of the Marie/Amina archetype (the
 * Ceremonial Sickle's own doom, Moonlight Ritual), "enemy" an enemy's (Vamp), "agenda" the current
 * agenda's (Burn After Reading), "any-card" whichever card in play (Hallow), "scenario-card" doom just
 * placed on a scenario card (Fortune or Fate).
 */
export interface TagDoomRemove extends TagDoomBase {
  type: TagTypeDoom.DoomRemove;
  from: "own-card" | "enemy" | "agenda" | "any-card" | "scenario-card";
}

/**
 * Keep doom from advancing the agenda — a stall effect: the agenda cannot advance by reaching
 * its threshold (Mystifying Song), doom on a card does not count toward it (Elle Rubash), or
 * doom cannot be placed / is cancelled as it is placed (Handcuffs, Fortune or Fate).
 */
export interface TagDoomPreventAdvance extends TagDoomBase {
  type: TagTypeDoom.DoomPreventAdvance;
}

/**
 * RELOCATE doom from one card to another live destination — between two cards at your
 * location (Amina Zidane's elder sign), or from an asset onto itself (Sin-Eater). Not removal (doom-remove returns the token
 * to the pool) and not placement from the pool (doom-add / cost-add-doom-self).
 */
export interface TagDoomMove extends TagDoomBase {
  type: TagTypeDoom.DoomMove;
}
