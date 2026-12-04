import type { Tag } from "./tag-interface-union.js";
import { TagTypeAbility, TagTypeKeyword } from "./tags/index.js";
import type { TaggedCard } from "./type.js";

/**
 * Tags nobody writes by hand, because the text box always tells: the kinds of ability a card has
 * (`ability-*`) and its keywords (`keyword-*`). They are added when the JSON is compiled, so a consumer
 * never needs the text itself.
 */

/** An ability starts a line, or the quoted text another card gains ("[fast] Draw the top card…"). */
const ability = (icon: string) => new RegExp(`(?:^|\\n|["“])\\s*(?:-\\s*)?\\[(?:${icon})\\]`);

const ABILITIES: [RegExp, TagTypeAbility][] = [
  [ability("action"), TagTypeAbility.AbilityAction],
  // The database writes the free triggered ability's icon both ways.
  [ability("fast|free"), TagTypeAbility.AbilityFree],
  [ability("reaction"), TagTypeAbility.AbilityReaction],
  [/<b>Forced<\/b>/, TagTypeAbility.AbilityForced],
];

/** A keyword is a sentence of its own in the line of keywords ("Dreaming 4. Fast. Uses (4 ammo)."). */
const keyword = (word: string) => new RegExp(`(?:^|\\n|[.)] )${word}\\.`);

const KEYWORDS: [RegExp, Exclude<TagTypeKeyword, TagTypeKeyword.KeywordDreaming>][] = [
  [keyword("Fast"), TagTypeKeyword.KeywordFast],
  [keyword("Permanent"), TagTypeKeyword.KeywordPermanent],
  [keyword("Exceptional"), TagTypeKeyword.KeywordExceptional],
  [keyword("Myriad"), TagTypeKeyword.KeywordMyriad],
  [keyword("Researched"), TagTypeKeyword.KeywordResearched],
  [keyword("Starting"), TagTypeKeyword.KeywordStarting],
  [keyword("Reward"), TagTypeKeyword.KeywordReward],
];

/** The tags a card's text gives it by itself. Weaknesses get none, like they get no tags. */
export function deriveTags({ text, cardType, subtype }: TaggedCard): Tag[] {
  if (subtype || !text) return [];
  const tags: Tag[] = [];
  // An investigator's abilities are not something a deck can include.
  if (cardType !== "investigator")
    for (const [pattern, type] of ABILITIES) if (pattern.test(text)) tags.push({ type } as Tag);
  for (const [pattern, type] of KEYWORDS) if (pattern.test(text)) tags.push({ type } as Tag);
  const dreaming = /(?:^|\n)Dreaming (\d+)\./.exec(text);
  if (dreaming) tags.push({ type: TagTypeKeyword.KeywordDreaming, value: Number(dreaming[1]) });
  return tags;
}

/** Every tag of a card: those written by hand, then those its text gives it. */
export const allTagsOf = (card: TaggedCard): Tag[] => [...card.tags, ...deriveTags(card)];
