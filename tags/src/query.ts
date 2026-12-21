import { compoundOf, compoundTags, type CompoundTag, type CompoundTagType } from "./compounds/index.ts";
import type { CompoundMember } from "./define.ts";
import type { BaseTag, BaseTagType } from "./tags/index.ts";

/** Questions about the compound definitions alone. Questions about cards are in `repository.ts`. */

/** A card that brings bonded cards (Miracle Wish) counts as having their tags, all but `keyword-bonded`: it is not
 *  bonded itself. */
export const passesToPartner = (type: string): boolean => type !== "keyword-bonded";

export function memberType(m: BaseTagType | CompoundMember): BaseTagType {
  return typeof m === "string" ? m : m.type;
}

export function memberMatches(m: BaseTagType | CompoundMember, tag: BaseTag): boolean {
  if (typeof m === "string") return tag.type === m;
  if (tag.type !== m.type) return false;
  const fields = tag as unknown as Record<string, unknown>;
  const holds = (own: unknown, v: unknown) => (Array.isArray(own) ? own.includes(v) : own === v);
  const all = (parameters: Record<string, unknown>) => Object.entries(parameters).every(([k, v]) => holds(fields[k], v));
  return all(m.where ?? {}) && !(m.unless && all(m.unless));
}

export function tagMatchesCompound(tag: BaseTag, type: CompoundTagType): boolean {
  return compoundOf(type).tags.some((m) => memberMatches(m, tag));
}

/** Whatever its `where`. */
export function compoundTagsContaining(type: BaseTagType): CompoundTag[] {
  return compoundTags.filter((c) => c.tags.some((m) => memberType(m) === type));
}

/**
 * The compounds a card with these tags is in. They are written into the JSON
 * (`script/export-json.ts`), so a consumer reads `HydratedCard.compoundTags` instead.
 */
export function resolveCompounds(tags: readonly BaseTag[]): CompoundTagType[] {
  return compoundTags
    .filter((ct) => ct.tags.some((m) => tags.some((t) => memberMatches(m, t))))
    .filter((ct) => !ct.notWith?.some((type) => tags.some((t) => t.type === type)))
    .filter((ct) => !ct.onlyWith || ct.onlyWith.some((type) => tags.some((t) => t.type === type)))
    .map((c) => c.type);
}
