import { TagBase } from "../../base.js";

export enum TagTypeSkillCommit {
  SkillCommitGainIcon = "skill-commit-gain-icon",
}

interface TagSkillCommitBase extends TagBase {}

/**
 * A committed card GAINS extra skill icons (often [wild]), frequently scaling
 * off a variable (charges spent, enemies engaged), or a support asset adds an
 * icon to an already-committed card. Distinct from skill-value margin tags and
 * from boost (which raise the investigator's value, not committed icons).
 */
export interface TagSkillCommitGainIcon extends TagSkillCommitBase {
  type: TagTypeSkillCommit.SkillCommitGainIcon;
}
