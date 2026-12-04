import { TagBase } from "../../base.js";

/** The card's keywords. Never written by hand: `deriveTags` reads them off the text (`src/derived.ts`). */
export enum TagTypeKeyword {
  KeywordFast = "keyword-fast",
  KeywordPermanent = "keyword-permanent",
  KeywordExceptional = "keyword-exceptional",
  KeywordMyriad = "keyword-myriad",
  KeywordResearched = "keyword-researched",
  KeywordStarting = "keyword-starting",
  KeywordDreaming = "keyword-dreaming",
  KeywordReward = "keyword-reward",
}

interface TagKeywordBase extends TagBase {}

/** Fast: played without an action. */
export interface TagKeywordFast extends TagKeywordBase {
  type: TagTypeKeyword.KeywordFast;
}

/** Permanent: starts in play and cannot be discarded. */
export interface TagKeywordPermanent extends TagKeywordBase {
  type: TagTypeKeyword.KeywordPermanent;
}

/** Exceptional: one copy per deck at twice the experience. */
export interface TagKeywordExceptional extends TagKeywordBase {
  type: TagTypeKeyword.KeywordExceptional;
}

/** Myriad: up to three copies per deck, the others at no experience. */
export interface TagKeywordMyriad extends TagKeywordBase {
  type: TagTypeKeyword.KeywordMyriad;
}

/** Researched: taken by upgrading its unidentified or untranslated version. */
export interface TagKeywordResearched extends TagKeywordBase {
  type: TagTypeKeyword.KeywordResearched;
}

/** Starting: one such card may begin the game in your opening hand. */
export interface TagKeywordStarting extends TagKeywordBase {
  type: TagTypeKeyword.KeywordStarting;
}

/** Dreaming X: enters play facedown with X dreams on it. */
export interface TagKeywordDreaming extends TagKeywordBase {
  type: TagTypeKeyword.KeywordDreaming;
  value: number;
}

/** Reward: earned from a scenario, then a card a deck can include. */
export interface TagKeywordReward extends TagKeywordBase {
  type: TagTypeKeyword.KeywordReward;
}
