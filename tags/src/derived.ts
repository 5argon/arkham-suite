import type { Tag } from "./tag-interface-union.js";
import {
  TagTypeAbility,
  TagTypeActionBold,
  TagTypeKeyword,
  TagTypeTimingAfter,
  TagTypeTimingDuring,
} from "./tags/index.js";
import type { TaggedCard } from "./type.js";

/**
 * Tags nobody writes by hand, because the text box always tells: the kinds of ability a card has
 * (`ability-*`), the actions its abilities perform in bold (`action-bold-*`), its keywords
 * (`keyword-*`), its play window (`timing-play-window`) and a reaction to drawing itself
 * (`timing-after-draw-self`). They are added when the JSON is compiled, so a consumer never needs the text itself.
 * A bold action can still be written by hand for an ability that performs one without the bold word
 * (Doppelgänger's "perform an evasion attempt").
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

/** A card played only in a window: "Play when…", "Play after…", "Play only if…", "Play during a skill
 *  test", "Play this card only after…" (Honed Instinct), "Play during your turn only if…" (End of the
 *  Road); not "Play only during your turn" nor "Play during any [fast] window". */
const PLAY_WINDOW =
  /(?:^|\n|[.)] )Play (?:this card )?(?:only |immediately )?(?:when|after|if|as|before|at|during(?! your turn)(?! any)|during your turn only if)\b/;

/** A trigger on drawing the card itself: "After you draw Cryptic Writings during your turn". */
function drawsItself(name: string, text: string): boolean {
  const own = name.replace(/ \(.*\)$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:After|When) you draw ${own}(?!\\w)`).test(text);
}

/** What an upgrade gives besides the abilities and keywords it spells out: "gains fast and "play during…"",
 *  "is now a [reaction] ability". */
const UPGRADE_ABILITIES: [RegExp, TagTypeAbility][] = [
  ...ABILITIES,
  [/is now a \[reaction\] ability/, TagTypeAbility.AbilityReaction],
];
const UPGRADE_KEYWORDS: [RegExp, TagTypeKeyword.KeywordFast][] = [
  [/["“]Fast\.|gains fast\b/, TagTypeKeyword.KeywordFast],
];

const BOLD_ACTIONS: [string, TagTypeActionBold][] = [
  ["Fight", TagTypeActionBold.ActionBoldFight],
  ["Evade", TagTypeActionBold.ActionBoldEvade],
  ["Investigate", TagTypeActionBold.ActionBoldInvestigate],
  ["Parley", TagTypeActionBold.ActionBoldParley],
  ["Engage", TagTypeActionBold.ActionBoldEngage],
  ["Move", TagTypeActionBold.ActionBoldMove],
  ["Resign", TagTypeActionBold.ActionBoldResign],
];

/** The actions an ability performs in bold: "<b>Fight.</b>", "<b>Fight/Evade.</b>", "<b>Fight</b>/<b>Evade.</b>",
 *  "<b>Engage. Fight.</b>", "<b>Investigate</b> <i>(your location)</i>". Not one the text only names ("a
 *  <b>Fight</b> action", "<b>Fight</b> ability"). */
export function boldActions(text: string): TagTypeActionBold[] {
  return [...new Set(boldActionsOn(text).map((a) => a.type))];
}

type AbilityIcon = "action" | "fast" | "reaction" | "free";
const ABILITY_ICONS: [string, AbilityIcon][] = [
  ["[action]", "action"],
  ["[fast]", "fast"],
  ["[reaction]", "reaction"],
  ["[free]", "free"],
];

/** The icon of the ability a spot in the text belongs to: the last one before it on its line. */
function abilityIconAt(text: string, at: number): AbilityIcon | undefined {
  const line = text.slice(text.lastIndexOf("\n", at - 1) + 1, at);
  let found: AbilityIcon | undefined;
  let last = -1;
  for (const [icon, on] of ABILITY_ICONS) {
    const i = line.lastIndexOf(icon);
    if (i > last) [last, found] = [i, on];
  }
  return found;
}

/** The bold actions with the icon of the ability each is on (Luger P08's Fight is on its [fast]
 *  ability), once for each icon. */
export function boldActionsOn(text: string): { type: TagTypeActionBold; on?: AbilityIcon }[] {
  const found = new Map<string, { type: TagTypeActionBold; on?: AbilityIcon }>();
  for (const m of text.matchAll(/<b>([^<]*)<\/b>(?=([^]{0,24}))/g)) {
    if (/^\s*(?:actions?|abilit(?:y|ies))\b/i.test(m[2].replace(/<\/?i>/g, ""))) continue;
    const words = m[1].split(/[/.]/).map((w) => w.trim());
    const on = abilityIconAt(text, m.index);
    for (const [word, type] of BOLD_ACTIONS)
      if (words.includes(word)) found.set(`${type}|${on ?? ""}`, on ? { type, on } : { type });
  }
  return [...found.values()];
}

/** The tags a card's text gives it by itself, and those its upgrades' texts add. Weaknesses get none, like
 *  they get no tags. */
export function deriveTags({ name, text, cardType, subtype, upgrades = [] }: TaggedCard): Tag[] {
  if (subtype) return [];
  const tags: Tag[] = [];
  // An investigator's abilities are not something a deck can include.
  if (cardType !== "investigator") {
    for (const [pattern, type] of ABILITIES) if (pattern.test(text)) tags.push({ type } as Tag);
    for (const action of boldActionsOn(text)) tags.push(action as Tag);
  }
  for (const [pattern, type] of KEYWORDS) if (pattern.test(text)) tags.push({ type } as Tag);
  if (cardType !== "investigator" && PLAY_WINDOW.test(text)) tags.push({ type: TagTypeTimingDuring.TimingPlayWindow } as Tag);
  if (cardType !== "investigator" && drawsItself(name, text)) tags.push({ type: TagTypeTimingAfter.TimingAfterDrawSelf } as Tag);
  const dreaming = /(?:^|\n)Dreaming (\d+)\./.exec(text);
  if (dreaming) tags.push({ type: TagTypeKeyword.KeywordDreaming, value: Number(dreaming[1]) });
  const printed = new Set<string>(tags.map((t) => t.type));
  for (const upgrade of upgrades) {
    for (const [pattern, type] of [...UPGRADE_ABILITIES, ...UPGRADE_KEYWORDS])
      if (!printed.has(type) && pattern.test(upgrade.text)) tags.push({ type, upgrade: upgrade.name } as Tag);
    for (const action of boldActionsOn(upgrade.text))
      if (!printed.has(action.type)) tags.push({ ...action, upgrade: upgrade.name } as Tag);
  }
  return tags;
}

/** Every tag of a card: those written by hand, then those its text gives it that aren't written. */
export function allTagsOf(card: TaggedCard): Tag[] {
  const written = new Set(card.tags.map((t) => `${t.type} ${t.upgrade ?? ""}`));
  return [...card.tags, ...deriveTags(card).filter((t) => !written.has(`${t.type} ${t.upgrade ?? ""}`))];
}

/** Every tag of the card as the latest taboo list rewrites it, read off its taboo text like the printed
 *  ones; undefined when the change leaves the tags as they are, or there is none. */
export function tabooTagsOf(card: TaggedCard): Tag[] | undefined {
  const taboo = card.taboo;
  if (!taboo || "same" in taboo) return undefined;
  return allTagsOf({ ...card, text: taboo.text, tags: taboo.tags, upgrades: taboo.upgrades ?? card.upgrades, taboo: undefined });
}
