import { TagBase } from "../../base.js";

// Conditions related to skill test results
export enum TagTypeSkillTestCondition {
  SkillTestConditionSuccessful = "skill-test-condition-successful",
  SkillTestConditionFail = "skill-test-condition-fail",
  SkillTestConditionSuccessfulDuringAnAttack = "skill-test-condition-successful-during-an-attack",
  SkillTestConditionSuccessfulDuringAnEvade = "skill-test-condition-successful-during-an-evade",
}

interface TagSkillTestConditionBase extends TagBase {}

export interface TagSkillTestConditionSuccessful extends TagSkillTestConditionBase {
  type: TagTypeSkillTestCondition.SkillTestConditionSuccessful;
}

/**
 * Does something when a test FAILS. `penalty` when that something is bad for you (Medical Texts
 * dealing damage, Grift's attack), or only undoes the card's own gain (Out the Door); without it
 * failing has an upside, such as getting the card back (Stall for Time) or the ammo (.18 Derringer).
 */
export interface TagSkillTestConditionFail extends TagSkillTestConditionBase {
  type: TagTypeSkillTestCondition.SkillTestConditionFail;
  penalty?: true;
}

export interface TagSkillTestConditionSuccessfulDuringAnAttack extends TagSkillTestConditionBase {
  type: TagTypeSkillTestCondition.SkillTestConditionSuccessfulDuringAnAttack;
}

/** Fires on a successful test performed during an EVADE — the symmetric sibling of skill-test-condition-successful-during-an-attack. */
export interface TagSkillTestConditionSuccessfulDuringAnEvade extends TagSkillTestConditionBase {
  type: TagTypeSkillTestCondition.SkillTestConditionSuccessfulDuringAnEvade;
}
