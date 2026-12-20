import type { BasicAction, SkillType, TestingBasicAction } from "@5argon/arkham-kohaku";
import type { TagType } from "./tags/index.ts";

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
export type TagSpec = Readonly<Record<string, ParameterSpec>>;

/** The tags of a topic, by group. */
export type TopicSpec = Readonly<Record<string, Readonly<Record<string, TagSpec>>>>;

/** A topic's tags. The words about them are in `text/en/<topic>.md`. */
export const defineTopic = <const T extends TopicSpec>(groups: T): T => groups;

/** Parameters that several tags of a topic take. */
export const defineParameters = <const D extends TagSpec>(parameters: D): D => parameters;

type Held<S> = S extends readonly (infer Word)[]
  ? Word
  : S extends { readonly several: readonly (infer Word)[] }
    ? Word[]
    : S extends keyof ParameterKinds
      ? ParameterKinds[S]
      : never;

/** A tag as a card carries it. `upgrade` names the upgrade of a customizable card that gives it. */
export type TagOf<Id, Spec> = { type: Id; upgrade?: string } & {
  [K in keyof Spec as K extends `${string}?` ? never : K]: Held<Spec[K]>;
} & {
  [K in keyof Spec as K extends `${infer Name}?` ? Name : never]?: Held<Spec[K]>;
};

/**
 * A member narrowed by its parameters: only tags that match every field of `where`, and none that match every
 * field of `unless`. `c-ally-support` takes `ready-asset` only `where: { restrictedToTrait: "Ally" }`. A
 * parameter with several words matches when it has the one asked.
 */
export interface CompoundMember {
  type: TagType;
  where?: Record<string, string | number | boolean>;
  unless?: Record<string, string | number | boolean>;
}

/** Never written on a card. A card is in it when one of its tags is a member. */
export interface CompoundSpec {
  tags: readonly (TagType | CompoundMember)[];
  /**
   * A card with any of these tags is not in it, whatever its members say: `c-testless` leaves out a card
   * whose effect comes from a skill test (Cheap Shot's evade is in ST.7 of its Fight).
   */
  notWith?: readonly TagType[];
  /**
   * A card is in it only if it also has one of these tags: `c-evade-consequence` keeps an automatic evade
   * that comes as a test's result (Cheap Shot), not one with no test (Stray Cat).
   */
  onlyWith?: readonly TagType[];
}

/** A topic's compounds. The words about them are in `text/en/<topic>.md`. */
export const defineCompounds = <const T extends Readonly<Record<`c-${string}`, CompoundSpec>>>(compounds: T): T => compounds;
