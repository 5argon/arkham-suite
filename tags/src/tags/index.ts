import type { BaseTagOf, BaseTagSpec, CategorySpec } from "../define.ts";
import { actions } from "./actions.ts";
import { assets } from "./assets.ts";
import { campaign } from "./campaign.ts";
import { cards } from "./cards.ts";
import { chaos } from "./chaos.ts";
import { clues } from "./clues.ts";
import { costs } from "./costs.ts";
import { encounter } from "./encounter.ts";
import { enemies } from "./enemies.ts";
import { protection } from "./protection.ts";
import { targeting } from "./targeting.ts";
import { tests } from "./tests.ts";
import { timing } from "./timing.ts";
import { traits } from "./traits.ts";
import { internal } from "./internal.ts";
import { innerPrefixes, type InnerPrefix } from "./inner-prefixes.ts";

export { innerPrefixes, type InnerPrefix };

/** Every base tag by category and prefix, in the order to learn them. */
export const tagCategories = {
  actions,
  costs,
  clues,
  enemies,
  targeting,
  tests,
  chaos,
  cards,
  assets,
  traits,
  protection,
  encounter,
  timing,
  campaign,
  internal,
} as const;

type ValueOf<T> = T extends unknown ? T[keyof T] : never;
type KeyOf<T> = T extends unknown ? keyof T : never;
type Categories = ValueOf<typeof tagCategories>;
type Prefixes = ValueOf<Categories>;

export type CategoryId = keyof typeof tagCategories;
/** The first word of a base tag's name. A tag alone under it is named only that (`customizable`). */
export type TagPrefix = KeyOf<Categories>;
export type BaseTagType = KeyOf<Prefixes>;

type Flat<T> = { [K in keyof T]: T[K] };
type TagIn<G> = G extends unknown ? { [Id in keyof G]: Flat<BaseTagOf<Id, G[Id]>> }[keyof G] : never;
/** A base tag with its parameters, as a card carries it. */
export type BaseTag = TagIn<Prefixes>;

interface BaseTagPlace {
  category: CategoryId;
  prefix: TagPrefix;
  /** The parameters it takes, as its definition has them. */
  parameters: BaseTagSpec;
}
const places = new Map<string, BaseTagPlace>(
  Object.entries(tagCategories).flatMap(([category, prefixes]) =>
    Object.entries(prefixes as CategorySpec).flatMap(([prefix, tags]) =>
      Object.entries(tags).map(([id, parameters]): [string, BaseTagPlace] => [id, { category: category as CategoryId, prefix: prefix as TagPrefix, parameters }]),
    ),
  ),
);

/** Every base tag, in the order of the categories. */
export const baseTagTypes = [...places.keys()] as BaseTagType[];
export const isBaseTagType = (id: string): id is BaseTagType => places.has(id);
/** Where a base tag is defined, and the parameters it takes. */
export const placeOfBaseTag = (id: BaseTagType): BaseTagPlace => places.get(id)!;
/** The inner prefix a base tag is in, if its prefix has one that its name starts with. */
export function innerPrefixOf(id: BaseTagType): InnerPrefix | undefined {
  const inner: readonly InnerPrefix[] | undefined = innerPrefixes[placeOfBaseTag(id).prefix as keyof typeof innerPrefixes];
  return inner?.find((start) => id.startsWith(`${start}-`));
}

/** The base tags whose names start so, for a compound that takes all of them. */
export const baseTagsStarting = (prefix: string): BaseTagType[] => baseTagTypes.filter((id) => id.startsWith(prefix));
