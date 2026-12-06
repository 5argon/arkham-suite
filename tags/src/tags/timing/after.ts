import { TagBase } from "../../base.js";

// Timing triggers that occur after specific game events
export enum TagTypeTimingAfter {
  TimingAfterEnemyAttacks = "timing-after-enemy-attacks",
  TimingAfterEntersPlay = "timing-after-enters-play",
  TimingAfterSuccessfullyInvestigate = "timing-after-successfully-investigate",
  TimingAfterFailSkillTest = "timing-after-fail-skill-test",
  TimingAfterEngageEnemy = "timing-after-engage-enemy",
  TimingAfterEvadeEnemy = "timing-after-evade-enemy",
  TimingAfterSuccessfullyEvadeEnemy = "timing-after-successfully-evade-enemy",
  TimingAfterDefeatEnemy = "timing-after-defeat-enemy",
  TimingAfterPlayCard = "timing-after-play-card",
  TimingAfterHealHorror = "timing-after-heal-horror",
  TimingAfterHealDamage = "timing-after-heal-damage",
  TimingAfterDiscoverClue = "timing-after-discover-clue",
  TimingAfterDiscardFromHand = "timing-after-discard-from-hand",
  TimingAfterPlaceClue = "timing-after-place-clue",
  TimingAfterDrawCard = "timing-after-draw-card",
  TimingAfterDrawSelf = "timing-after-draw-self",
  TimingAfterSealCancelIgnoreToken = "timing-after-seal-cancel-ignore-token",
}

interface TagTimingAfterBase extends TagBase {}

export interface TagTimingAfterEnemyAttacks extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterEnemyAttacks;
}

export interface TagTimingAfterEntersPlay extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterEntersPlay;
}

export interface TagTimingAfterSuccessfullyInvestigate extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterSuccessfullyInvestigate;
}

/**
 * The "after you fail a skill test" reaction/play window — the defining Survivor
 * fail-forward trigger. Distinct from SkillTestConditionFail (a result-gate).
 */
export interface TagTimingAfterFailSkillTest extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterFailSkillTest;
  /** What the trigger does is bad for you (Marcus Sengstacke's horror). */
  penalty?: true;
}

/** "After you engage an enemy" trigger (e.g. Zoey's Cross). */
export interface TagTimingAfterEngageEnemy extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterEngageEnemy;
}

/**
 * Reaction/play window after an enemy is evaded (you evade, or an enemy at your location is evaded), the
 * evade counterpart to timing-after-engage-enemy. Any evasion counts: an automatic one with no test (Stray
 * Cat) or as another test's ST.7 result (Cheap Shot), as for Rita Young and Covert Ops.
 */
export interface TagTimingAfterEvadeEnemy extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterEvadeEnemy;
}

/**
 * "After you SUCCESSFULLY evade" (Sticky Fingers, Lucius Galloway): only a successful evasion attempt.
 * An enemy evaded automatically is evaded but not successfully evaded, so it triggers only
 * timing-after-evade-enemy. "Successfully evaded or defeated" (Microscope) takes this one.
 */
export interface TagTimingAfterSuccessfullyEvadeEnemy extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterSuccessfullyEvadeEnemy;
}

/**
 * "After you defeat an enemy" (Roland Banks), or one at your location is defeated (Bounty), or an attached
 * enemy (On the Hunt). A weapon's own "if this attack defeats" bonus doesn't count. Your own card being
 * defeated is timing-when-defeated.
 */
export interface TagTimingAfterDefeatEnemy extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterDefeatEnemy;
}

/**
 * Reaction/forced trigger firing "after you play a card" of trait X (Heirloom of Hyperborea: a Spell) or
 * of card type Y (Wendy's Amulet, Double Double: "after you play an event"). Give at least one of
 * `trait` / `cardType`. Distinct from trait-support-X (synergy, not a timing window).
 */
export interface TagTimingAfterPlayCard extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterPlayCard;
  /** The played card's trait, e.g. "Spell", "Item", "Tactic". */
  trait?: string;
  /** The played card's type, when the trigger keys on type instead of trait. */
  cardType?: "event" | "asset" | "skill";
}

/**
 * Reaction window "after a card effect heals horror" (Carolyn Fern, Hypnotic
 * Therapy) — the heal-payoff trigger, distinct from the heal effect itself
 * (TagTypeHeal, which these cards reward rather than perform).
 */
export interface TagTimingAfterHealHorror extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterHealHorror;
}

/**
 * The same window for damage: "after (or when) a card effect heals damage" (Vincent Lee, Surgical
 * Kit), the heal-payoff trigger rather than the heal itself.
 */
export interface TagTimingAfterHealDamage extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterHealDamage;
}

/**
 * Reaction window "after you discover a clue" (Alice Luxley, Hawk-Eye Folding
 * Camera). Fires on clue DISCOVERY by any means, including testless — distinct
 * from timing-after-successfully-investigate, which keys on the investigate test.
 */
export interface TagTimingAfterDiscoverClue extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterDiscoverClue;
}

/**
 * Reaction window "after you discard 1 or more cards from your hand" (Lawrence Carlisle, Ample Supplies,
 * George Barnaby): a payoff for discarding, not the discarding itself (cost-discard-card).
 */
export interface TagTimingAfterDiscardFromHand extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterDiscardFromHand;
  /** Only this card being discarded ("After you discard Moonstone from your hand"). */
  self?: true;
}

/**
 * Reaction window after your clues are PLACED on your location, or spent (Research Notes, Press Pass):
 * a payoff for the clue-dropping cards (clue-place-your-location, cost-*-spend-clue), not discovery,
 * which is timing-after-discover-clue.
 */
export interface TagTimingAfterPlaceClue extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterPlaceClue;
}

/**
 * Reaction window "after you draw a card" (conditions may narrow WHICH card —
 * Dream-Enhancing Serum fires on drawing a duplicate). NOT for a card reacting
 * to drawing ITSELF (Cryptic Writings — a play-from-hand trigger) and NOT for
 * encounter draws ("You handle this one!").
 */
export interface TagTimingAfterDrawCard extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterDrawCard;
}

/**
 * The card reacts to being drawn itself: "[reaction] After you draw Cryptic Writings during your turn:
 * Play it" (Winds of Power, Quick Shot). Read off the text, never written.
 */
export interface TagTimingAfterDrawSelf extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterDrawSelf;
}

/**
 * Reaction window after you SEAL, CANCEL, or IGNORE a chaos token — the Drowned City
 * token-control payoff (Agatha Crane's turn-end trigger, Oculus Mortuum accumulating
 * evidence). Distinct from the control effects themselves (chaos-seal-*, cancel-chaos,
 * chaos-ignore-*), which these cards reward rather than perform.
 */
export interface TagTimingAfterSealCancelIgnoreToken extends TagTimingAfterBase {
  type: TagTypeTimingAfter.TimingAfterSealCancelIgnoreToken;
  /** Sealing a token is one of the ways (not Jacqueline Fine, who only looks for canceled and ignored). */
  seal?: true;
}
