import type { TopicId } from "./tags/index.ts";

/**
 * Reads `text/<locale>/<topic>.md`, the words about a topic's tags:
 *
 *     # The topic's name
 *     What the topic is about.
 *
 *     ## Compounds
 *     ### c-a-compound
 *     The first paragraph is the short description, shown in lists.
 *
 *     What follows is the long one.
 *
 *     ## a-group
 *     ### a-group-family-*
 *     What all the tags whose names start so have in common.
 *     ### a-group-family-tag
 *
 * A card is linked as `[Knife](/card/01086)`, and another tag is its name in backticks.
 */
export interface Description {
  /** One paragraph of markdown. */
  short: string;
  /** Markdown, empty when the short one says it all. */
  long: string;
}

export interface TopicText extends Description {
  name: string;
  groups: Record<string, Description>;
  /** By the name of the tag or compound, or of a family of tags (`cost-action-*`). */
  tags: Record<string, Description>;
}

/** The heading the compounds are under, where a group's name would be. */
const COMPOUNDS = "Compounds";

export function parseTopicText(markdown: string): TopicText {
  const topic: TopicText = { name: "", short: "", long: "", groups: {}, tags: {} };
  for (const part of markdown.split(/^(?=#{1,3} )/m)) {
    const heading = /^(#{1,3}) (.+)\n?/.exec(part);
    if (!heading) continue;
    const [first = "", ...rest] = part.slice(heading[0].length).trim().split(/\n\s*\n/);
    const description = { short: first.trim(), long: rest.join("\n\n").trim() };
    const name = heading[2].trim();
    if (heading[1] === "#") Object.assign(topic, { name, ...description });
    else if (heading[1] === "###") topic.tags[name] = description;
    else if (name !== COMPOUNDS) topic.groups[name] = description;
  }
  return topic;
}

/** The words without their links and backticks, for JSON and lists. */
export const plainText = (markdown: string): string =>
  markdown.replace(/\[([^\][]+)\]\([^)]*\)/g, "$1").replace(/`([^`]+)`/g, "$1");

export type TopicTexts = Record<TopicId, TopicText>;
