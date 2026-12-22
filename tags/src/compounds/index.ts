import type { CompoundSpec } from "../define.ts";
import type { CategoryId } from "../tags/index.ts";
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
import { tests } from "./tests.ts";
import { timing } from "./timing.ts";
import { traits } from "./traits.ts";
import { internal } from "./internal.ts";

/** Every compound by category, the ones to learn first in front. */
export const compoundCategories = {
  actions,
  costs,
  clues,
  enemies,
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
} as const satisfies Partial<Record<CategoryId, unknown>>;

type ValueOf<T> = T extends unknown ? T[keyof T] : never;
type KeyOf<T> = T extends unknown ? keyof T : never;
export type CompoundTagType = KeyOf<ValueOf<typeof compoundCategories>>;

export interface CompoundTag extends CompoundSpec {
  type: CompoundTagType;
  category: CategoryId;
}

export const compoundTags: readonly CompoundTag[] = Object.entries(compoundCategories).flatMap(([category, compounds]) =>
  Object.entries(compounds as Record<string, CompoundSpec>).map(([type, spec]) => ({ type: type as CompoundTagType, category: category as CategoryId, ...spec })),
);
const byType = new Map<string, CompoundTag>(compoundTags.map((c) => [c.type, c]));

/** A compound's name starts so, which tells it from a tag. */
export const COMPOUND_PREFIX = "c-";
export const isCompoundTagType = (id: string): id is CompoundTagType => byType.has(id);
export const compoundOf = (type: CompoundTagType): CompoundTag => byType.get(type)!;
