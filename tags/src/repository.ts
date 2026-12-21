import { compoundOf, compoundTags, type CompoundTagType } from "./compounds/index.ts";
import type { CompoundMember } from "./define.ts";
import type { HydratedCard } from "./hydrate.ts";
import { memberMatches, memberType } from "./query.ts";
import { baseTagTypes, type BaseTag, type BaseTagType } from "./tags/index.ts";

export interface BaseTagUsage {
  type: BaseTagType;
  count: number;
}

export interface CompoundUsage {
  type: CompoundTagType;
  count: number;
}

export interface MemberUsage {
  type: BaseTagType;
  where?: CompoundMember["where"];
  unless?: CompoundMember["unless"];
  onlyWith?: CompoundMember["onlyWith"];
  /** With its `where`, `unless` and `onlyWith`. */
  count: number;
}

/** Queries over a set of hydrated cards. Each count is of cards. */
export interface TagRepository {
  readonly cards: HydratedCard[];

  tagsOfCard(code: string): BaseTag[] | undefined;
  compoundTagsOfCard(code: string): CompoundTagType[];

  cardsByTagType(type: BaseTagType): HydratedCard[];
  cardsByCompoundTag(type: CompoundTagType): HydratedCard[];

  tagTypeCount(type: BaseTagType): number;
  compoundTagCount(type: CompoundTagType): number;

  /** Only those some card has, in the order of the categories. */
  listUsedTagTypes(): BaseTagUsage[];
  listCompoundTags(): CompoundUsage[];

  compoundTagMemberUsages(type: CompoundTagType): MemberUsage[];
}

function countEach<T>(lists: Iterable<Iterable<T>>): Map<T, number> {
  const counts = new Map<T, number>();
  for (const list of lists) for (const type of new Set(list)) counts.set(type, (counts.get(type) ?? 0) + 1);
  return counts;
}

export function createRepository(cards: HydratedCard[]): TagRepository {
  const byCode = new Map(cards.map((c) => [c.code, c]));
  const tagCounts = countEach(cards.map((c) => c.tags.map((t) => t.type)));
  const compoundCounts = countEach(cards.map((c) => c.compoundTags));
  const tagTypeCount = (type: BaseTagType) => tagCounts.get(type) ?? 0;
  const compoundTagCount = (type: CompoundTagType) => compoundCounts.get(type) ?? 0;

  return {
    cards,
    tagsOfCard: (code) => byCode.get(code)?.tags,
    compoundTagsOfCard: (code) => byCode.get(code)?.compoundTags ?? [],
    cardsByTagType: (type) => cards.filter((c) => c.tags.some((t) => t.type === type)),
    cardsByCompoundTag: (type) => cards.filter((c) => c.compoundTags.includes(type)),
    tagTypeCount,
    compoundTagCount,
    listUsedTagTypes: () => baseTagTypes.filter((type) => tagCounts.has(type)).map((type) => ({ type, count: tagTypeCount(type) })),
    listCompoundTags: () => compoundTags.map(({ type }) => ({ type, count: compoundTagCount(type) })),
    compoundTagMemberUsages: (type) =>
      compoundOf(type).tags.map((m) => ({
        ...(typeof m === "string" ? {} : { where: m.where, unless: m.unless, onlyWith: m.onlyWith }),
        type: memberType(m),
        count: cards.filter((c) => c.tags.some((t) => memberMatches(m, t, c.tags))).length,
      })),
  };
}
