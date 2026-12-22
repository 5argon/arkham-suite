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

/** Whether a card has a tag, or is in a compound. */
export type CardHas = (id: string) => boolean;

/**
 * What a card with these tags has: its tags, and the compounds it is in, each worked out once. A compound that
 * leads back to itself through its conditions counts as not had there, so a loop ends (lint forbids one).
 */
export function cardHas(tags: readonly BaseTag[]): CardHas {
  const known = new Map<string, boolean>();
  const working = new Set<string>();
  const has: CardHas = (id) => {
    if (!id.startsWith("c-")) return tags.some((t) => t.type === id);
    const done = known.get(id);
    if (done !== undefined) return done;
    if (working.has(id)) return false;
    working.add(id);
    const c = compoundOf(id as CompoundTagType);
    const isIn =
      !!c &&
      c.tags.some((m) => tags.some((t) => memberMatches(m, t, has))) &&
      !c.notWith?.some(has) &&
      (!c.onlyWith || c.onlyWith.some(has));
    working.delete(id);
    known.set(id, isIn);
    return isIn;
  };
  return has;
}

/** Whether a tag of a card with these tags is the member. Pass `cardHas` of the card when asking many times. */
export function memberMatches(m: BaseTagType | CompoundMember, tag: BaseTag, cardTags: readonly BaseTag[] | CardHas): boolean {
  if (typeof m === "string") return tag.type === m;
  if (tag.type !== m.type) return false;
  if (m.onlyWith && !m.onlyWith.some(typeof cardTags === "function" ? cardTags : cardHas(cardTags))) return false;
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
  const has = cardHas(tags);
  return compoundTags.filter((ct) => has(ct.type)).map((c) => c.type);
}
