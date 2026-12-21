import { COMPOUND_PREFIX, isCompoundTagType, type CompoundTagType } from "./compounds/index.ts";
import { isBaseTagType, type BaseTag } from "./tags/index.ts";
import type { CardUpgrade } from "./type.ts";

/**
 * Reads `@5argon/arkham-tags/cards.json`, where a card's compounds sit in the same `tags` list as
 * its tags, told apart by their `c-` prefix.
 */

/** A tag with its arguments, or a compound. */
export interface RawTag {
  type: string;
  [field: string]: unknown;
}

export interface RawCard {
  code: string;
  name: string;
  text?: string;
  level?: number;
  cardType?: string;
  /** Its `tags` are empty then. */
  subtype?: "weakness" | "basicweakness";
  /** A customizable card's upgrade sheet. */
  upgrades?: CardUpgrade[];
  tags: RawTag[];
}

export interface HydratedCard {
  code: string;
  name: string;
  text?: string;
  level?: number;
  cardType?: string;
  subtype?: "weakness" | "basicweakness";
  /** A customizable card's upgrade sheet. A tag one of them gives names it (`upgrade`). */
  upgrades?: CardUpgrade[];
  tags: BaseTag[];
  compoundTags: CompoundTagType[];
}

export interface HydrateOptions {
  /** Throw on an unknown tag instead of dropping it. */
  strict?: boolean;
}

export function isCompoundEntry(entry: RawTag): boolean {
  return entry.type.startsWith(COMPOUND_PREFIX);
}

export function hydrateCard(raw: RawCard, opts: HydrateOptions = {}): HydratedCard {
  const tags: BaseTag[] = [];
  const compoundTags: CompoundTagType[] = [];
  for (const entry of raw.tags) {
    if (isCompoundEntry(entry)) {
      if (isCompoundTagType(entry.type)) compoundTags.push(entry.type);
      else if (opts.strict) throw new Error(`Unknown compound type "${entry.type}" on card ${raw.code}`);
    } else if (isBaseTagType(entry.type)) {
      tags.push(entry as unknown as BaseTag);
    } else if (opts.strict) {
      throw new Error(`Unknown tag type "${entry.type}" on card ${raw.code}`);
    }
  }
  return {
    code: raw.code,
    name: raw.name,
    text: raw.text,
    level: raw.level,
    cardType: raw.cardType,
    subtype: raw.subtype,
    ...(raw.upgrades ? { upgrades: raw.upgrades } : {}),
    tags,
    compoundTags,
  };
}

/** Give the result to {@link createRepository} to query it. */
export function hydrate(raw: RawCard[], opts: HydrateOptions = {}): HydratedCard[] {
  return raw.map((c) => hydrateCard(c, opts));
}
