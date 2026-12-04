import { TagBase } from "../../base.js";

export enum TagTypeDoom {
  DoomAdd = "doom-add",
  DoomCheck = "doom-check",
  DoomRemove = "doom-remove",
  DoomPreventAdvance = "doom-prevent-advance",
  DoomMove = "doom-move",
  DoomCannotBePlaced = "doom-cannot-be-placed",
  DoomNotCounted = "doom-not-counted",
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
 * agenda's (Burn After Reading), "any-card" whichever card in play (Hallow). Doom cancelled as it is
 * placed is cancel-doom (Fortune or Fate).
 */
export interface TagDoomRemove extends TagDoomBase {
  type: TagTypeDoom.DoomRemove;
  from: "own-card" | "enemy" | "agenda" | "any-card";
}

/**
 * "The agenda cannot advance by reaching its doom threshold" (Mystifying Song). Doom that cannot be
 * placed is doom-cannot-be-placed (Handcuffs), doom that does not count is doom-not-counted (Elle
 * Rubash), doom cancelled as it is placed is cancel-doom (Fortune or Fate).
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

/** "Doom cannot be placed on" a card (Handcuffs: the attached enemy). `target` says where, as doom-add. */
export interface TagDoomCannotBePlaced extends TagDoomBase {
  type: TagTypeDoom.DoomCannotBePlaced;
  target: "own-card" | "agenda" | "enemy";
}

/** Doom on a card "does not count towards the agenda's doom threshold" (Elle Rubash: 1 on each attached asset). */
export interface TagDoomNotCounted extends TagDoomBase {
  type: TagTypeDoom.DoomNotCounted;
}
