import type { TagOf, TagSpec, TopicSpec } from "../define.ts";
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

/** Every tag by topic and group, in the order to learn them. */
export const tagTopics = {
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
} as const;

type ValueOf<T> = T extends unknown ? T[keyof T] : never;
type KeyOf<T> = T extends unknown ? keyof T : never;
type Topics = ValueOf<typeof tagTopics>;
type Groups = ValueOf<Topics>;

export type TopicId = keyof typeof tagTopics;
/** Every tag of a group starts with the group's name. */
export type TagGroupId = KeyOf<Topics>;
export type TagType = KeyOf<Groups>;

type Flat<T> = { [K in keyof T]: T[K] };
type TagIn<G> = G extends unknown ? { [Id in keyof G]: Flat<TagOf<Id, G[Id]>> }[keyof G] : never;
/** A tag with its parameters, as a card carries it. */
export type Tag = TagIn<Groups>;

interface TagPlace {
  topic: TopicId;
  group: TagGroupId;
  /** The parameters it takes, as its definition has them. */
  parameters: TagSpec;
}
const places = new Map<string, TagPlace>(
  Object.entries(tagTopics).flatMap(([topic, groups]) =>
    Object.entries(groups as TopicSpec).flatMap(([group, tags]) =>
      Object.entries(tags).map(([id, parameters]): [string, TagPlace] => [id, { topic: topic as TopicId, group: group as TagGroupId, parameters }]),
    ),
  ),
);

/** Every tag, in the order of the topics. */
export const tagTypes = [...places.keys()] as TagType[];
export const isTagType = (id: string): id is TagType => places.has(id);
/** Where a tag is defined, and the parameters it takes. */
export const placeOfTag = (id: TagType): TagPlace => places.get(id)!;
/** The tags whose names start so, for a compound that takes all of them. */
export const tagsStarting = (prefix: string): TagType[] => tagTypes.filter((id) => id.startsWith(prefix));
