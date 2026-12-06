import { TagBase } from "../../base.js";

export enum TagTypeCondition {
  ConditionResource = "condition-resource",
  ConditionSanity = "condition-sanity",
  ConditionHealth = "condition-health",
  ConditionDamageOnYou = "condition-damage-on-you",
  ConditionHorrorOnYou = "condition-horror-on-you",
  ConditionHandSize = "condition-hand-size",
  ConditionEngagedAlone = "condition-engaged-alone",
  ConditionClueHeld = "condition-clue-held",
  ConditionCopies = "condition-copies",
  ConditionFailedTests = "condition-failed-tests",
  ConditionActions = "condition-actions",
  ConditionDamageHorrorTaken = "condition-damage-horror-taken",
  ConditionAssetsDefeated = "condition-assets-defeated",
  ConditionAdditionalTokensRevealed = "condition-additional-tokens-revealed",
}

interface TagConditionBase extends TagBase {
  /** Whether the threshold is an at-least (`min`) or at-most (`max`) gate. */
  comparison: "min" | "max";
  /** The threshold the investigator's current self-state is compared against. */
  value: number;
}

/** Gates or scales on the investigator's current resource count. */
export interface TagConditionResource extends TagConditionBase {
  type: TagTypeCondition.ConditionResource;
}

/** Gates or scales on the investigator's current remaining sanity. */
export interface TagConditionSanity extends TagConditionBase {
  type: TagTypeCondition.ConditionSanity;
}

/** Gates on the investigator's current remaining health, the twin of condition-sanity (Sacrificial Doll:
 *  3 or fewer). */
export interface TagConditionHealth extends TagConditionBase {
  type: TagTypeCondition.ConditionHealth;
}

/**
 * Gates or scales on the damage on the investigator: scales with it when there's no threshold (Rough
 * gains a wild icon per 2 damage), or needs at least `value` (Sophie flips at 5 or more).
 */
export interface TagConditionDamageOnYou extends TagBase {
  type: TagTypeCondition.ConditionDamageOnYou;
  comparison?: "min" | "max";
  value?: number;
}

/** The same for the horror on the investigator (Fight or Flight's +X, Commune with the Cosmos's X clues). */
export interface TagConditionHorrorOnYou extends TagBase {
  type: TagTypeCondition.ConditionHorrorOnYou;
  comparison?: "min" | "max";
  value?: number;
}

/** Gates or scales on the number of cards in the investigator's hand. */
export interface TagConditionHandSize extends TagConditionBase {
  type: TagTypeCondition.ConditionHandSize;
}

/**
 * Gates on a lone engagement — the relevant enemy is the ONLY enemy engaged with you
 * (e.g. Machete's "+1 damage if it is the only enemy engaged with you"). A flag, not a
 * numeric threshold, so it does not carry a comparison/value.
 */
export interface TagConditionEngagedAlone extends TagBase {
  type: TagTypeCondition.ConditionEngagedAlone;
}

/**
 * Cares about the number of clues the INVESTIGATOR personally holds — GATES on a threshold
 * (Newspaper: bonus if you control 2+ clues → comparison/value set) or SCALES with the
 * count (Search for the Truth: draw cards equal to clues on you → no threshold, args omitted).
 */
export interface TagConditionClueHeld extends TagBase {
  type: TagTypeCondition.ConditionClueHeld;
  /** Comparison for a threshold gate; omit when the effect simply scales with the count. */
  comparison?: "min" | "max";
  /** Threshold value for a gate; omit when scaling. */
  value?: number;
}

/**
 * Cares about MULTIPLE COPIES of a card — the Dream-Eaters "copies matter"
 * family. Usually copies of ITSELF (`of` omitted): Segment of Onyx (3 in play →
 * assemble), Three Aces (3 committed), Fortuitous Discovery (X = copies in
 * discard), Dream-Enhancing Serum / Mind's Eye / Spiritual Resolve / Easy Mark
 * (hand copies). `of: "chosen"` = copies of another card you pick (Lucid
 * Dreaming fetches a duplicate). `zone` = where the copies are counted.
 */
export interface TagConditionCopies extends TagBase {
  type: TagTypeCondition.ConditionCopies;
  zone?: "in-play" | "hand" | "discard" | "committed";
  of?: "self" | "chosen";
}

/** Scales with how many skill tests an investigator FAILED (Lifeline). */
export interface TagConditionFailedTests extends TagBase {
  type: TagTypeCondition.ConditionFailedTests;
}

/**
 * Scales with how many actions were taken: "for each action you performed this turn" (Pay Day,
 * Calculated Risk), "this round" (Center Stage), "completed by any investigator this phase" (Take the
 * Initiative), or "being spent" on this ability (Chicago Typewriter). Not "Play only as your first
 * action", which gates on no action yet.
 */
export interface TagConditionActions extends TagBase {
  type: TagTypeCondition.ConditionActions;
  /** Which actions count. */
  span: "turn" | "round" | "phase" | "ability";
  /** More actions work against you (Take the Initiative loses a [wild] for each). */
  penalty?: true;
}

/** Scales with the damage and/or horror you just took, "for each point of damage and/or horror you took"
 *  (Blood Will Have Blood, Retribution). */
export interface TagConditionDamageHorrorTaken extends TagBase {
  type: TagTypeCondition.ConditionDamageHorrorTaken;
}

/** Scales with the assets its effect defeated, "for each asset defeated by this effect" (Wrong Place,
 *  Right Time). */
export interface TagConditionAssetsDefeated extends TagBase {
  type: TagTypeCondition.ConditionAssetsDefeated;
}

/** Scales with the chaos tokens revealed beyond the first, "for each additional chaos token revealed
 *  during this skill test" (Confidence). */
export interface TagConditionAdditionalTokensRevealed extends TagBase {
  type: TagTypeCondition.ConditionAdditionalTokensRevealed;
}
