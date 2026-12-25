import type { BaseTag, BaseTagType } from "./tags/index.ts";
import type { TaggedCard } from "./type.ts";

type AbilityTag = Extract<BaseTagType, `ability-${string}`>;
type KeywordTag = Extract<BaseTagType, `keyword-${string}`>;
type BoldActionTag = Extract<BaseTagType, `action-bold-${string}`>;

/**
 * Tags the text box always tells: the kinds of ability a card has (`ability-*`), the actions its abilities
 * perform in bold (`action-bold-*`), its keywords (`keyword-*`), when it can be played (`timing-play-when`)
 * and a reaction to drawing itself (`timing-draw-self`). The pack files write them like any other tag,
 * so a pack file shows all a card has. Lint `text-tags` checks them against the text, and the scripts that
 * write a card's text (`import-cards`, `apply-taboo`, `sync-text`) fill them in. A bold action can also be
 * written for an ability that performs one without the bold word (Doppelgänger's "perform an evasion
 * attempt"), allowed one card at a time.
 */

/** An ability starts a line, or the quoted text another card gains ("[fast] Draw the top card…"). */
const ability = (icon: string) => new RegExp(`(?:^|\\n|["“])\\s*(?:-\\s*)?\\[(?:${icon})\\]`);

const ABILITIES: [RegExp, AbilityTag][] = [
  [ability("action"), "ability-triggered-action"],
  // Both are the icon of the free triggered ability. The card data calls it "fast", the game doesn't.
  [ability("fast|free"), "ability-triggered-free"],
  [ability("reaction"), "ability-triggered-reaction"],
  [/<b>Forced<\/b>/, "ability-forced"],
  [/<b>Revelation<\/b>/, "ability-revelation"],
];

/** A keyword is a sentence of its own in the line of keywords ("Dreaming 4. Fast. Uses (4 ammo)."). */
const keyword = (word: string) => new RegExp(`(?:^|\\n|[.)] )${word}\\.`);

const KEYWORDS: [RegExp, Exclude<KeywordTag, "keyword-dreaming">][] = [
  [keyword("Fast"), "keyword-fast"],
  [keyword("Permanent"), "keyword-permanent"],
  [keyword("Exceptional"), "keyword-exceptional"],
  [keyword("Myriad"), "keyword-myriad"],
  [keyword("Researched"), "keyword-researched"],
  [keyword("Starting"), "keyword-starting"],
  [keyword("Reward"), "keyword-reward"],
  [/(?:^|\n|[.)] )Bonded \(/, "keyword-bonded"],
];

/** A card played only at a moment or under a condition: "Play when…", "Play after…", "Play only if…", "Play during a skill
 *  test", "Play this card only after…" (Honed Instinct), "Play during your turn only if…" (End of the
 *  Road); not "Play only during your turn" nor "Play during any player window". */
const PLAY_WHEN =
  /(?:^|\n|[.)] )Play (?:this card )?(?:only |immediately )?(?:when|after|if|as|before|at|during(?! your turn)(?! any)|during your turn only if)\b/;

/** A trigger on drawing the card itself: "After you draw Cryptic Writings during your turn". */
function drawsItself(name: string, text: string): boolean {
  const own = name.replace(/ \(.*\)$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:After|When) you draw ${own}(?!\\w)`).test(text);
}

/** What an upgrade gives besides the abilities and keywords it spells out: "gains fast and "play during…"",
 *  "is now a [reaction] ability". */
const UPGRADE_ABILITIES: [RegExp, AbilityTag][] = [
  ...ABILITIES,
  [/is now a \[reaction\] ability/, "ability-triggered-reaction"],
];
const UPGRADE_KEYWORDS: [RegExp, KeywordTag][] = [
  [/["“]Fast\.|gains fast\b/, "keyword-fast"],
];

const BOLD_ACTIONS: [string, BoldActionTag][] = [
  ["Fight", "action-bold-fight"],
  ["Evade", "action-bold-evade"],
  ["Investigate", "action-bold-investigate"],
  ["Parley", "action-bold-parley"],
  ["Engage", "action-bold-engage"],
  ["Move", "action-bold-move"],
  ["Resign", "action-bold-resign"],
];

/** The actions an ability performs in bold: "<b>Fight.</b>", "<b>Fight/Evade.</b>", "<b>Fight</b>/<b>Evade.</b>",
 *  "<b>Engage. Fight.</b>", "<b>Investigate</b> <i>(your location)</i>". Not one the text only names ("a
 *  <b>Fight</b> action", "<b>Fight</b> ability"). */
export function boldActions(text: string): BoldActionTag[] {
  return [...new Set(boldActionsOn(text).map((a) => a.type))];
}

type AbilityKind = "action" | "free" | "reaction";
const ABILITY_ICONS: [string, AbilityKind][] = [
  ["[action]", "action"],
  ["[fast]", "free"],
  ["[free]", "free"],
  ["[reaction]", "reaction"],
];

/** The kind of triggered ability a spot in the text belongs to: the last icon before it on its line. */
function abilityKindAt(text: string, at: number): AbilityKind | undefined {
  const line = text.slice(text.lastIndexOf("\n", at - 1) + 1, at);
  let found: AbilityKind | undefined;
  let last = -1;
  for (const [icon, on] of ABILITY_ICONS) {
    const i = line.lastIndexOf(icon);
    if (i > last) [last, found] = [i, on];
  }
  return found;
}

/** The bold actions with the kind of triggered ability each is on (Luger P08's Fight is on its free one),
 *  once for each kind. */
export function boldActionsOn(text: string): { type: BoldActionTag; trigger?: AbilityKind }[] {
  const found = new Map<string, { type: BoldActionTag; trigger?: AbilityKind }>();
  for (const m of text.matchAll(/<b>([^<]*)<\/b>(?=([^]{0,24}))/g)) {
    if (/^\s*(?:actions?|abilit(?:y|ies))\b/i.test(m[2].replace(/<\/?i>/g, ""))) continue;
    const words = m[1].split(/[/.]/).map((w) => w.trim());
    const on = abilityKindAt(text, m.index);
    for (const [word, type] of BOLD_ACTIONS)
      if (words.includes(word)) found.set(`${type}|${on ?? ""}`, on ? { type, trigger: on } : { type });
  }
  return [...found.values()];
}

/** The tags a card's text gives it by itself, and those its upgrades' texts add. Weaknesses get none, like
 *  they get no tags. */
export function deriveTags({ name, text, cardType, subtype, upgrades = [] }: TaggedCard): BaseTag[] {
  if (subtype) return [];
  const tags: BaseTag[] = [];
  // An investigator's abilities are not something a deck can include.
  if (cardType !== "investigator") {
    for (const [pattern, type] of ABILITIES) if (pattern.test(text)) tags.push({ type } as BaseTag);
    for (const action of boldActionsOn(text)) tags.push(action as BaseTag);
  }
  for (const [pattern, type] of KEYWORDS) if (pattern.test(text)) tags.push({ type } as BaseTag);
  if (cardType !== "investigator" && PLAY_WHEN.test(text)) tags.push({ type: "timing-play-when" } as BaseTag);
  if (cardType !== "investigator" && drawsItself(name, text)) tags.push({ type: "timing-draw-self", timing: "after" } as BaseTag);
  const dreaming = /(?:^|\n)Dreaming (\d+)\./.exec(text);
  if (dreaming) tags.push({ type: "keyword-dreaming", value: Number(dreaming[1]) });
  const printed = new Set<string>(tags.map((t) => t.type));
  for (const upgrade of upgrades) {
    for (const [pattern, type] of [...UPGRADE_ABILITIES, ...UPGRADE_KEYWORDS])
      if (!printed.has(type) && pattern.test(upgrade.text)) tags.push({ type, upgrade: upgrade.name } as BaseTag);
    for (const action of boldActionsOn(upgrade.text))
      if (!printed.has(action.type)) tags.push({ ...action, upgrade: upgrade.name } as BaseTag);
  }
  return tags;
}

/** Whether the text decides a tag of this kind. */
export const isReadOffText = (type: string): boolean =>
  /^(ability-|keyword-|action-bold-)/.test(type) || type === "timing-play-when" || type === "timing-draw-self";

/** A card's tags, then those its text gives that it lacks: what a script writes for a new or changed text. */
export function withTextTags(card: TaggedCard): BaseTag[] {
  const written = new Set(card.tags.map((t) => `${t.type} ${t.upgrade ?? ""}`));
  return [...card.tags, ...deriveTags(card).filter((t) => !written.has(`${t.type} ${t.upgrade ?? ""}`))];
}
