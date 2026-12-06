import { TagBase } from "../../base.js";

// Timing windows, regardless of whether the ability is a fast action, a free triggered
// ability, a reaction or Forced (Tetsuo Mori reacts where Brother Xavier's twins are Forced).
export enum TagTypeTimingWhen {
  TimingWhenEnemyAttacks = "timing-when-enemy-attacks",
  TimingWhenEnemySpawnsYourLocation = "timing-when-enemy-spawns-your-location",
  TimingWhenEnemyEntersLocation = "timing-when-enemy-enters-location",
  TimingWhenLeavesPlay = "timing-when-leaves-play",
  TimingWhenDefeated = "timing-when-defeated",
  TimingWhenTakeDamage = "timing-when-take-damage",
  TimingWhenTakeHorror = "timing-when-take-horror",
  TimingWhenWouldFailTest = "timing-when-would-fail-test",
  TimingWhenSearchDeck = "timing-when-search-deck",
}

interface TagTimingWhenBase extends TagBase {}

export interface TagTimingWhenEnemyAttacks extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenEnemyAttacks;
}

export interface TagTimingWhenEnemySpawnsYourLocation extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenEnemySpawnsYourLocation;
}

/** Reactive window at the moment a test WOULD fail (modified value known, failure not yet locked) — lets a last-second boost flip it (Lucky!). Distinct from timing-after-fail-skill-test. */
export interface TagTimingWhenWouldFailTest extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenWouldFailTest;
}

/**
 * Window at the moment an investigator WOULD search a deck (their own or the
 * encounter deck) — Mandy Thompson's signature search-enhancement window.
 * Distinct from deck-search-reaction (a card reacting to being FOUND).
 */
export interface TagTimingWhenSearchDeck extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenSearchDeck;
}

/**
 * Window: an enemy ENTERS a location (moves into or spawns at it) — the Trap cycle's attached
 * location (Snare Trap, Decoy Trap), your location (Gather Intel). An enemy
 * spawning specifically is timing-when-enemy-spawns-your-location.
 */
export interface TagTimingWhenEntersLocation extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenEnemyEntersLocation;
}

/**
 * Window: a card leaves play, said in those words or as being discarded (Key of Ys, Remington Model 1858).
 * "When ... is defeated" is timing-when-defeated, though a defeated card leaves play too: c-leaves-play
 * joins both.
 */
export interface TagTimingWhenLeavesPlay extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenLeavesPlay;
}

/**
 * Window: a card is DEFEATED, usually the card itself (Rookie Cop, Bodyguard, Leather Coat's exile), or
 * one it watches (Tommy Muldoon's assets, Decorated Skull after an investigator, Ally asset or enemy).
 * "Would be defeated" is prevention, not this (Oathsworn). Defeating an enemy yourself is
 * timing-after-defeat-enemy.
 */
export interface TagTimingWhenDefeated extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenDefeated;
}

/**
 * Window: damage is dealt to / placed on you or one of your cards (Armor of Ardennes,
 * "I've had worse…", Guard Dog). `source: "enemy-attack"` when only an enemy attack's damage
 * counts (Guard Dog, Flesh Ward, Survival Knife, Lesson Learned).
 */
export interface TagTimingWhenTakeDamage extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenTakeDamage;
  source?: "enemy-attack";
  /** Only damage on this card itself counts, "placed on / assigned to / dealt to [this card]" (Guard Dog,
   *  Detective Sherman, Armor of Ardennes): direct damage, which goes on you, never triggers it. */
  self?: true;
  /** What the trigger does is bad for you, a Forced test or limit (Enchanted Armor, Miskatonic Archaeology
   *  Funding): no payoff for being hurt. */
  penalty?: true;
}

/** The horror twin of timing-when-take-damage, with the same `source` narrowing. */
export interface TagTimingWhenTakeHorror extends TagTimingWhenBase {
  type: TagTypeTimingWhen.TimingWhenTakeHorror;
  source?: "enemy-attack";
  /** Only horror on this card itself counts (Cloak of Resonance, Guard Dog): direct horror never triggers it. */
  self?: true;
  /** What the trigger does is bad for you, a Forced test or limit (Enchanted Armor, Miskatonic Archaeology
   *  Funding): no payoff for being hurt. */
  penalty?: true;
}
