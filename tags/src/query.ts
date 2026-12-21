import { compoundOf, compoundTags, type CompoundTag, type CompoundTagType } from "./compounds/index.ts";
import type { Between, CompoundMember } from "./define.ts";
import type { BaseTag, BaseTagType } from "./tags/index.ts";

/** Questions about the compound definitions alone. Questions about cards are in `repository.ts`. */

/** A card that brings bonded cards (Miracle Wish) counts as having their tags, all but `keyword-bonded`: it is not
 *  bonded itself. */
export const passesToPartner = (type: string): boolean => type !== "keyword-bonded";

/** Whether a value asked of a parameter is a range (`{ from: 2 }`), not one value. */
export const isBetween = (v: unknown): v is Between =>
  typeof v === "object" && v !== null && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => k === "from" || k === "to");

/** Whether a parameter holds the value asked: one of its words, or a number in the range. */
export const holdsValue = (own: unknown, asked: unknown): boolean =>
  isBetween(asked)
    ? typeof own === "number" && own >= (asked.from ?? -Infinity) && own <= (asked.to ?? Infinity)
    : Array.isArray(own)
      ? own.includes(asked)
      : own === asked;

export function memberType(m: BaseTagType | CompoundMember): BaseTagType {
  return typeof m === "string" ? m : m.type;
}

/** Whether a tag of a card with these tags is the member. */
export function memberMatches(m: BaseTagType | CompoundMember, tag: BaseTag, cardTags: readonly BaseTag[]): boolean {
  if (typeof m === "string") return tag.type === m;
  if (tag.type !== m.type) return false;
  if (m.onlyWith && !cardTags.some((t) => m.onlyWith!.includes(t.type))) return false;
  const fields = tag as unknown as Record<string, unknown>;
  const all = (parameters: Record<string, unknown>) => Object.entries(parameters).every(([k, v]) => holdsValue(fields[k], v));
  return all(m.where ?? {}) && !(m.unless && all(m.unless));
}

export function tagMatchesCompound(tag: BaseTag, type: CompoundTagType, cardTags: readonly BaseTag[]): boolean {
  return compoundOf(type).tags.some((m) => memberMatches(m, tag, cardTags));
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
    .filter((ct) => ct.tags.some((m) => tags.some((t) => memberMatches(m, t, tags))))
    .filter((ct) => !ct.notWith?.some((type) => tags.some((t) => t.type === type)))
    .filter((ct) => !ct.onlyWith || ct.onlyWith.some((type) => tags.some((t) => t.type === type)))
    .map((c) => c.type);
}
