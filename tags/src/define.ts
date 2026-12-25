import type { BasicAction, SkillType, TestingBasicAction } from "@5argon/arkham-kohaku";
import type { BaseTagType } from "./tags/index.ts";

/** `"dynamic"` is an amount the game works out, like "X is the number of clues you have". */
export type Amount = number | "dynamic";

/** What a parameter of a tag holds, by the word its definition uses. */
export interface ParameterKinds {
  amount: Amount;
  number: number;
  /** Present or left out, never false. */
  yes: true;
  boolean: boolean;
  text: string;
  texts: string[];
  skill: `${SkillType}`;
  action: `${BasicAction}`;
  "test action": `${TestingBasicAction}`;
  timing: "before" | "when" | "at/if" | "after";
  range: "all" | { type: "top" | "bottom"; cards: Amount };
}

/** A kind above, the words it can be one of, or the words it can have several of. */
export type ParameterSpec = keyof ParameterKinds | readonly string[] | { readonly several: readonly string[] };

/** The parameters a tag takes. One whose name ends in `?` can be left out. */
export type BaseTagSpec = Readonly<Record<string, ParameterSpec>>;

/** The base tags of a category, by prefix. */
export type CategorySpec = Readonly<Record<string, Readonly<Record<string, BaseTagSpec>>>>;

/** A category's base tags. The words about them are in `text/en/<category>.md`. */
export const defineCategory = <const T extends CategorySpec>(prefixes: T): T => prefixes;

/** Parameters that several tags of a category take. */
export const defineParameters = <const D extends BaseTagSpec>(parameters: D): D => parameters;

type Held<S> = S extends readonly (infer Word)[]
  ? Word
  : S extends { readonly several: readonly (infer Word)[] }
    ? Word[]
    : S extends keyof ParameterKinds
      ? ParameterKinds[S]
      : never;

/**
 * A tag as a card carries it. `upgrade` names the upgrade of a customizable card that gives it. `note` says why the
 * tag is there when it looks wrong at first sight: lint takes it as the reason for a warning about the tag, the
 * scripts print it beside the tag, and the release leaves it out.
 */
export type BaseTagOf<Id, Spec> = { type: Id; upgrade?: string; note?: string } & {
  [K in keyof Spec as K extends `${string}?` ? never : K]: Held<Spec[K]>;
} & {
  [K in keyof Spec as K extends `${infer Name}?` ? Name : never]?: Held<Spec[K]>;
};

/**
 * A member narrowed by its parameters: only tags that match every field of `where`, and none that match every
 * field of `unless`. `c-ally-support` takes `ready-asset` only `where: { restrictedToTrait: "Ally" }`. A
 * parameter with several words matches when it has the one asked.
 */
/**
 * A base tag, or a compound the card is in, for a condition: `c-internal-paid-by-no-action` stands for every way
 * to pay no action. A compound named here is worked out for the card first, and one that leads back to itself
 * counts as not had (lint calls that an error).
 */
export type ConditionTag = BaseTagType | `c-${string}`;

/** A number from `from` to `to`, either end left open: `{ from: 2 }` is 2 or more. Never "dynamic". */
export interface Between {
  from?: number;
  to?: number;
}

export interface CompoundMember {
  type: BaseTagType;
  where?: Record<string, string | number | boolean | Between>;
  unless?: Record<string, string | number | boolean | Between>;
  /**
   * The member counts only on a card that also has one of these tags or compounds, as `onlyWith` of a whole
   * compound does for all its members: `c-action-compression` takes a move only with
   * `c-internal-paid-by-no-action` (Loner), not one an action pays for.
   */
  onlyWith?: readonly ConditionTag[];
  /** Why the member is kept when it matches no card yet. */
  note?: string;
}

/** Never written on a card. A card is in it when one of its tags is a member. */
export interface CompoundSpec {
  tags: readonly (BaseTagType | CompoundMember)[];
  /**
   * A card with any of these tags or compounds is not in it, whatever its members say: `c-testless` leaves out
   * a card in `c-internal-on-a-test` (Cheap Shot's evade is in ST.7 of its Fight).
   */
  notWith?: readonly ConditionTag[];
  /**
   * A card is in it only if it also has one of these tags or compounds: `c-evade-consequence` keeps an
   * automatic evade that comes as a test's result (Cheap Shot), not one with no test (Stray Cat).
   */
  onlyWith?: readonly ConditionTag[];
}

/** A category's compounds. The words about them are in `text/en/<category>.md`. */
export const defineCompounds = <const T extends Readonly<Record<`c-${string}`, CompoundSpec>>>(compounds: T): T => compounds;
