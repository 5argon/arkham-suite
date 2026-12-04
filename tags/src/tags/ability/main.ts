import { TagBase } from "../../base.js";

/**
 * Which kinds of ability the text box has. Never written by hand: `deriveTags` reads them off the text
 * (`src/derived.ts`), since the icon or the bold word always tells.
 */
export enum TagTypeAbility {
  AbilityAction = "ability-action",
  AbilityFree = "ability-free",
  AbilityReaction = "ability-reaction",
  AbilityForced = "ability-forced",
}

interface TagAbilityBase extends TagBase {}

/** An ability that costs an action ([action]). */
export interface TagAbilityAction extends TagAbilityBase {
  type: TagTypeAbility.AbilityAction;
}

/** A [fast] (free) triggered ability. */
export interface TagAbilityFree extends TagAbilityBase {
  type: TagTypeAbility.AbilityFree;
}

/** A [reaction] triggered ability. */
export interface TagAbilityReaction extends TagAbilityBase {
  type: TagTypeAbility.AbilityReaction;
}

/** A Forced ability. */
export interface TagAbilityForced extends TagAbilityBase {
  type: TagTypeAbility.AbilityForced;
}
