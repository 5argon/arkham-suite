/**
 * What a change to the tags moves, to judge before it is released: every card that joined or left a tag,
 * a compound or a widget of arkham.life, or whose tag has other parameters. It compares the pack files
 * with the last release (`json/release`) and the widgets' kept lists (`reference/widgets.json`).
 *
 *   node ./script/changes.ts            write changes.md, keeping what is ticked in it
 *   node ./script/changes.ts --accept   keep the widgets' new lists; fails while a move isn't ticked
 *
 * A person or an agent reads changes.md and ticks each move that is right. `yarn release` accepts. The
 * tags of a new card are shown but not judged here, only where they lead it: its compounds and widgets.
 * A tag or compound that was removed or renamed is one move, not one for each card it had, and so is a
 * parameter renamed with the same values.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Card } from "@5argon/arkham-kohaku";
import {
  compoundTags,
  isCompoundTagType,
  isBaseTagType,
  memberMatches,
  parameterText,
  placeOfBaseTag,
  plainText,
  type CardTaboo,
  type BaseTag,
} from "../src/index.ts";
import { loadCorpus, loadParameterTexts, loadTexts, root } from "./lib.ts";
import { entries, originalOf } from "./release-data.ts";
import { asksTags, cardOf, currentLists, loadWidgets, pool, saveWidgets, type Widget, type WidgetList } from "./widget-lists.ts";

const FILE = join(root, "changes.md");
const accept = process.argv.includes("--accept");

// ---------- before and after ----------

type TagParameters = { type: string; [parameter: string]: unknown }[];
interface Box {
  tags: string[];
  parameters: TagParameters;
}
const released = async <T>(file: string): Promise<T> => JSON.parse(await readFile(join(root, "json", "release", file), "utf8")) as T;
const ids = await released<{ cards: Record<string, string[]>; taboo: Record<string, { tags: string[] }> }>("card-tags.json");
const parameters = await released<Record<string, TagParameters>>("card-tag-parameters.json");
const tabooParameters = await released<Record<string, TagParameters>>("card-tag-taboo-parameters.json");

const isDefined = (id: string): boolean => isBaseTagType(id) || isCompoundTagType(id);
const cardsById = (lists: Iterable<[string, string[]]>): Map<string, Set<string>> => {
  const found = new Map<string, Set<string>>();
  for (const [code, tags] of lists) for (const id of tags) (found.get(id) ?? found.set(id, new Set()).get(id)!).add(code);
  return found;
};
const cardsBefore = cardsById(Object.entries(ids.cards));
const cardsNow = cardsById([...entries].map(([code, e]) => [code, e.tags]));
/** Old name → new name: a name that is gone, and one that wasn't there, on nearly the same cards. */
const renamed = new Map<string, string>();
for (const [id, had] of cardsBefore) {
  if (isDefined(id)) continue;
  const same = ([, has]: [string, Set<string>]) => has.intersection(had).size / has.union(had).size;
  const [best] = [...cardsNow].filter(([other]) => !cardsBefore.has(other) && other.startsWith("c-") === id.startsWith("c-")).sort((a, b) => same(b) - same(a));
  if (best && same(best) >= 0.8) renamed.set(id, best[0]);
}
const nameNow = (id: string): string => renamed.get(id) ?? id;

/** A tag's parameters as one string, the same whatever order they are written in. */
const valuesOf = ({ type: _, ...rest }: TagParameters[number]): string =>
  JSON.stringify(Object.fromEntries(Object.entries(rest).sort(([a], [b]) => a.localeCompare(b))));
const withName = (t: TagParameters[number], old: string, name: string): TagParameters[number] =>
  Object.fromEntries(Object.entries(t).map(([k, v]) => [k === old ? name : k, v])) as TagParameters[number];
/** Tag → old parameter → new one: a parameter its definition lost, and one it gained that nearly every card that had the
 *  first has with the same value. */
const renamedParameters = new Map<string, Map<string, string>>();
{
  const was = Object.entries(parameters).flatMap(([code, tags]) => tags.map((t) => ({ code, t: { ...t, type: nameNow(t.type) } })));
  for (const type of new Set(was.map(({ t }) => t.type))) {
    if (!isBaseTagType(type)) continue;
    const mine = was.filter(({ t }) => t.type === type);
    const takes = new Set(Object.keys(placeOfBaseTag(type).parameters).map((k) => k.replace(/\?$/, "")));
    const had = new Set(mine.flatMap(({ t }) => Object.keys(t)).filter((k) => k !== "type" && k !== "upgrade"));
    const gained = [...takes].filter((k) => !had.has(k));
    for (const old of [...had].filter((k) => !takes.has(k))) {
      const codes = [...new Set(mine.filter(({ t }) => old in t).map(({ code }) => code))];
      const sameUnder = (name: string) =>
        codes.filter((code) => {
          const now = (entries.get(code)?.parameters ?? []) as unknown as TagParameters;
          const values = (tags: TagParameters) => tags.filter((t) => t.type === type).map(valuesOf).sort().join(" ");
          return values(mine.filter((m) => m.code === code).map(({ t }) => withName(t, old, name))) === values(now);
        }).length;
      const [best] = gained.map((name) => [name, sameUnder(name)] as const).sort(([, a], [, b]) => b - a);
      if (best && best[1] >= codes.length * 0.8) (renamedParameters.get(type) ?? renamedParameters.set(type, new Map()).get(type)!).set(old, best[0]);
    }
  }
}
const parametersNow = (t: TagParameters[number]): TagParameters[number] =>
  [...(renamedParameters.get(t.type) ?? [])].reduce((tag, [old, name]) => (old in tag ? withName(tag, old, name) : tag), t);

const before = (code: string, taboo: boolean): Box | undefined => {
  const box =
    taboo && ids.taboo[code]
      ? { tags: ids.taboo[code].tags, parameters: tabooParameters[code] ?? [] }
      : ids.cards[code] && { tags: ids.cards[code], parameters: parameters[code] ?? [] };
  return box && { tags: box.tags.map(nameNow), parameters: box.parameters.map((t) => parametersNow({ ...t, type: nameNow(t.type) })) };
};
const after = (code: string, taboo: boolean): Box | undefined => {
  const entry = entries.get(code);
  const box = (taboo && entry?.taboo) || entry;
  return box && { tags: box.tags, parameters: box.parameters as unknown as TagParameters };
};

// ---------- moves ----------

interface Move {
  /** What moved, the same for every card that moved so. */
  key: string;
  /** What to judge it by. */
  about: string;
  /** Nobody has to judge it. */
  shown?: boolean;
}

const isCompound = (id: string): boolean => id.startsWith("c-");
const words = await loadTexts();
const describe = (id: string): string => plainText(words.tag(id).short);
/** The tags of a card that put it in a compound. */
const through = (id: string, box: Box | undefined): string => {
  const members = compoundTags.find((c) => c.type === id)?.tags ?? [];
  const all = (box?.parameters ?? []) as unknown as BaseTag[];
  const tags = all.filter((t) => members.some((m) => memberMatches(m, t, all))).map((t) => t.type);
  return tags.length ? ` Through ${[...new Set(tags)].map((t) => `\`${t}\``).join(", ")}.` : "";
};
const parametersOf = (box: Box, id: string): string =>
  box.parameters
    .filter((t) => t.type === id)
    .map(valuesOf)
    .sort()
    .join(" ");

/** What the tags and compounds of a card did from one box to the other. */
function boxMoves(was: Box | undefined, is: Box | undefined, isNew: boolean): Move[] {
  const [old, now] = [new Set(was?.tags.filter(isDefined)), new Set(is?.tags)];
  const move = (id: string, way: "joined" | "left", box: Box | undefined): Move => ({
    key: `${way} the ${isCompound(id) ? "compound" : "tag"} **${id}**`,
    about: `${describe(id)}${isCompound(id) ? through(id, box) : ""}`,
    shown: isNew && !isCompound(id),
  });
  return [
    ...[...now].filter((id) => !old.has(id)).map((id) => move(id, "joined", is)),
    ...[...old].filter((id) => !now.has(id)).map((id) => move(id, "left", was)),
    ...[...now]
      .filter((id) => old.has(id) && parametersOf(was!, id) !== parametersOf(is!, id))
      .map((id) => ({ key: `other parameters for the tag **${id}**: ${parametersOf(was!, id)} → ${parametersOf(is!, id)}`, about: describe(id) })),
  ];
}

/** The moves of a card as printed and as the latest taboo list has it: once where they are the same. */
const PRINTED = " as printed only";
const TABOO = " under the taboo list only";
function bothWays(printed: Move[], taboo: Move[] | null): Move[] {
  if (!taboo) return printed;
  const missing = (from: Move[], other: Move[], when: string) =>
    from.filter((m) => !other.some((o) => o.key === m.key)).map((m) => ({ ...m, key: `${m.key}${when}` }));
  return [...printed.filter((m) => taboo.some((t) => t.key === m.key)), ...missing(printed, taboo, PRINTED), ...missing(taboo, printed, TABOO)];
}

const texts = new Map((await loadCorpus()).map((c) => [c.code, c]));
const moves = new Map<string, Move[]>();
const canonical = new Map(pool.map((c) => [originalOf(c.code), c.code as string]));
const isNew = (code: string): boolean => !ids.cards[code];
for (const code of new Set([...Object.keys(ids.cards), ...entries.keys()])) {
  const boxed = !!entries.get(code)?.taboo || !!ids.taboo[code];
  const way = (taboo: boolean) => boxMoves(before(code, taboo), after(code, taboo), isNew(code));
  const list = bothWays(way(false), boxed ? way(true) : null);
  if (list.length) moves.set(code, list);
}

const kept = await loadWidgets();
const unknown = kept.flatMap((w) => w.lists.flatMap((l) => asksTags(l.rule).filter((id) => !isDefined(id)).map((id) => `${id} (${w.title})`)));
if (unknown.length) {
  console.error(
    `✗ Rules in reference/widgets.json ask tags that are gone: ${[...new Set(unknown)].join(", ")}.\n` +
      "  Renamed: write the new id in those rules, and in arkham.life's card-filters.ts. Split or dropped: the widget needs a new rule.",
  );
  process.exit(1);
}
const now = currentLists(kept);
interface WidgetMove {
  widget: Widget;
  list: WidgetList;
  way: "joined" | "left";
  when: string;
  investigators: string[];
}
const widgetMoves = new Map<string, Map<string, WidgetMove>>();
kept.forEach((widget, i) =>
  widget.lists.forEach((list, j) => {
    const result = now[i].lists[j];
    const asks = asksTags(list.rule).length > 0;
    const note = (codes: string[], way: "joined" | "left", when: string) => {
      for (const code of codes) {
        // A list that asks no tag takes a new card by its type, trait or level.
        if (!asks && isNew(code)) continue;
        const mine = widgetMoves.get(code) ?? widgetMoves.set(code, new Map()).get(code)!;
        const key = [widget.id, list.choice, way, when].join();
        const known = mine.get(key) ?? mine.set(key, { widget, list, way, when, investigators: [] }).get(key)!;
        if (list.investigator) known.investigators.push(cardOf(list.investigator)?.name ?? list.investigator);
      }
    };
    const without = (a: string[], b: string[]) => a.filter((code) => !b.includes(code));
    const taboo = (l: WidgetList) => l.taboo ?? l.cards;
    for (const [way, printed, rewritten] of [
      ["joined", without(result.cards, list.cards), without(taboo(result), taboo(list))],
      ["left", without(list.cards, result.cards), without(taboo(list), taboo(result))],
    ] as const) {
      note(printed.filter((code) => rewritten.includes(code)), way, "");
      note(without(printed, rewritten), way, PRINTED);
      note(without(rewritten, printed), way, TABOO);
    }
  }),
);
for (const [code, mine] of widgetMoves) {
  const list = [...mine.values()].map(({ widget, list, way, when, investigators }): Move => {
    const title = `${investigators.length ? (list.title ?? widget.title) : widget.title}${list.choice ? ` › ${list.choice}` : ""}`;
    return {
      key: `${way} the widget **${title}**${investigators.length ? ` of ${investigators.join(", ")}` : ""}${when}`,
      about: `${widget.why ?? ""} Rule: \`${list.rule}\`.`.trim(),
    };
  });
  moves.set(code, [...(moves.get(code) ?? []), ...list]);
}

// ---------- cards that moved the same way, together ----------

/** A card and its reprints, by the printing the widgets count it under. */
const oneCard = (code: string): string => canonical.get(originalOf(code)) ?? originalOf(code);
interface Group {
  codes: string[];
  moves: Move[];
}
const perCard = new Map<string, Group>();
for (const [code, list] of moves) {
  // A widget lists one printing, so a reprint goes with it when its tags moved the same.
  const tagPart = list.filter((m) => !m.key.includes(" the widget ")).map((m) => m.key).sort().join("\n");
  const key = `${oneCard(code)}\n${tagPart}`;
  const group = perCard.get(key);
  if (!group) perCard.set(key, { codes: [code], moves: list });
  else {
    group.codes.push(code);
    if (list.length > group.moves.length) group.moves = list;
  }
}
const groups = [
  ...Map.groupBy(perCard.values(), (g) => g.moves.map((m) => `${m.key}${m.shown ? "*" : ""}`).sort().join("\n")).values(),
].map((cards) => ({ cards: cards.map((c) => c.codes), moves: cards[0].moves }));
groups.sort((a, b) => b.cards.length - a.cards.length || a.cards[0][0].localeCompare(b.cards[0][0]));

const idOf = (codes: string[][], key: string): string =>
  createHash("sha1").update(`${codes.flat().sort().join()} ${key}`).digest("hex").slice(0, 8);

// ---------- what was ticked ----------

const LINE = /^- \[(.)\] .*<!-- ([0-9a-f]{8}) -->(.*)$/;
const ticked = new Map<string, { on: boolean; note: string }>();
if (existsSync(FILE))
  for (const line of (await readFile(FILE, "utf8")).split("\n")) {
    const m = LINE.exec(line);
    if (m) ticked.set(m[2], { on: /x/i.test(m[1]), note: m[3].trimEnd() });
  }
const box = (id: string, text: string): string => `- [${ticked.get(id)?.on ? "x" : " "}] ${text} <!-- ${id} -->${ticked.get(id)?.note ?? ""}`;

const ALL = "all of these are right";
const open: string[] = [];
let toJudge = 0;
const nameOf = (code: string): string => cardOf(code)?.name ?? texts.get(code)?.name ?? "?";
const withLevel = (code: string): string => `${nameOf(code)}${cardOf(code)?.xp ? ` (${cardOf(code)!.xp})` : ""}`;
const names = (set: Set<string>): string => (set.size > 8 ? `${[...set].slice(0, 8).join(", ")} and ${set.size - 8} more` : [...set].join(", "));
const title = (codes: string[]): string => `${nameOf(codes[0])} (${codes.join(", ")})`;
const cardClasses = (c: Card): string => [c.cardClass?.class1, c.cardClass?.class2, c.cardClass?.class3].filter(Boolean).join("/");
const aboutCard = (codes: string[]): string => {
  const code = codes.find((c) => texts.has(c)) ?? codes.map((c) => originalOf(c)).find((c) => texts.has(c)) ?? codes[0];
  const card = cardOf(codes[0]);
  const facts = [card?.cardClass ? cardClasses(card) : "", card?.cardType, card?.xp === undefined ? "" : `level ${card.xp}`, (card?.traits ?? []).join(" ")];
  const tabooed = (texts.get(code) as { taboo?: CardTaboo } | undefined)?.taboo;
  const tags = (after(codes[0], false)?.tags ?? []).filter((id) => !isCompound(id));
  return [
    `**${title(codes)}** ${facts.filter(Boolean).join(", ")}  `,
    `${(texts.get(code)?.text ?? "").replace(/\s*\n\s*/g, " / ")}  `,
    ...(tabooed && "text" in tabooed ? [`Under the taboo list: ${tabooed.text.replace(/\s*\n\s*/g, " / ")}  `] : []),
    `Tags now: ${tags.map((t) => `\`${t}\``).join(" ") || "none"}`,
  ].join("\n");
};

const sections = groups.map((g) => {
  const judged = g.moves.filter((m) => !m.shown);
  const all = idOf(g.cards, ALL);
  toJudge += judged.length;
  if (!ticked.get(all)?.on)
    for (const m of judged) if (!ticked.get(idOf(g.cards, m.key))?.on) open.push(`${g.cards.length > 3 ? `${g.cards.length} cards` : g.cards.map((c) => nameOf(c[0])).join(", ")} ${m.key.replaceAll("**", "")}`);
  return [
    `## ${g.cards.length > 1 ? `${g.cards.length} cards that moved the same way` : nameOf(g.cards[0][0])}${isNew(g.cards[0][0]) ? " (new)" : ""}`,
    "",
    g.cards.map(aboutCard).join("\n\n"),
    "",
    ...(judged.length > 1 ? [box(all, ALL)] : []),
    ...judged.map((m) => box(idOf(g.cards, m.key), `${m.key}${m.about ? `. ${m.about}` : ""}`)),
  ].join("\n");
});

// ---------- removed and renamed tags and compounds ----------

/** What still has the cards of a removed tag or compound: the closest one, then those with the most of what
 *  it lacks, three at most. Then the cards that none of them has. */
function removedLine(id: string, codes: string[]): string {
  const cards = new Set(codes.map(oneCard));
  const others = new Map<string, Set<string>>();
  for (const [code, { tags }] of entries)
    for (const other of tags) if (isCompound(other) === isCompound(id)) (others.get(other) ?? others.set(other, new Set()).get(other)!).add(oneCard(code));
  let missed = cards;
  const covers: string[] = [];
  while (missed.size && covers.length < 3) {
    const score = (other: Set<string>): number => {
      const has = missed.intersection(other).size;
      return covers.length ? has - other.size / 10000 : has / other.union(cards).size;
    };
    const [best] = [...others].filter(([, o]) => !missed.isDisjointFrom(o)).sort(([, x], [, y]) => score(y) - score(x));
    if (!best || (covers.length && missed.intersection(best[1]).size * 20 < cards.size)) break;
    covers.push(`\`${best[0]}\` has ${missed.intersection(best[1]).size}${covers.length ? " more" : ""}`);
    missed = missed.difference(best[1]);
  }
  const line =
    `the ${isCompound(id) ? "compound" : "tag"} **${id}** is removed. Of its ${cards.size} cards ${covers.join(", ") || "none shares another"}` +
    `${missed.size ? `. Left out: ${names(new Set([...missed].map(withLevel)))}` : ""}.`;
  const tick = idOf([codes], `removed ${id}`);
  toJudge++;
  if (!ticked.get(tick)?.on) open.push(`${id} is removed`);
  return box(tick, line);
}
function renamedLine(id: string, codes: string[]): string {
  const now = nameNow(id);
  const tick = idOf([codes], `renamed ${id} ${now}`);
  toJudge++;
  if (!ticked.get(tick)?.on) open.push(`${id} is now ${now}`);
  return box(tick, `the ${isCompound(id) ? "compound" : "tag"} **${id}** is now **${now}**. ${describe(now)}`);
}
const gone = [...cardsBefore].filter(([id]) => !isDefined(id)).sort(([a], [b]) => a.localeCompare(b));
const parameterWords = await loadParameterTexts();
/** One move for each parameter renamed, with every tag it was renamed on. */
const parameterRenames = [...Map.groupBy([...renamedParameters].flatMap(([tag, names]) => [...names].map(([old, name]) => ({ tag, old, name }))), (r) => `${r.old} ${r.name}`).values()].map(
  (renames) => {
    const { old, name } = renames[0];
    const tags = renames.map((r) => r.tag).sort();
    const tick = idOf([tags], `renamed parameter ${old} ${name}`);
    toJudge++;
    if (!ticked.get(tick)?.on) open.push(`parameter ${old} is now ${name}`);
    const words = plainText(parameterText(parameterWords, name, tags[0]) ?? "");
    return { old, name, tags, line: box(tick, `the parameter **${old}** of ${tags.map((t) => `**${t}**`).join(", ")} is now **${name}**, with the same values. ${words}`.trim()) };
  },
);
const removed = [...gone.map(([id, codes]) => (renamed.has(id) ? renamedLine : removedLine)(id, [...codes])), ...parameterRenames.map((r) => r.line)];

// ---------- each list ----------

const perList = new Map<string, { joined: Set<string>; left: Set<string>; other: Set<string> }>();
for (const g of groups)
  for (const m of g.moves) {
    const [, way = "joined", what = "new cards without tags"] = /^(joined|left|other parameters for) the (.*?)(?:: \{.*)?$/s.exec(m.key) ?? [];
    const list = perList.get(what) ?? perList.set(what, { joined: new Set(), left: new Set(), other: new Set() }).get(what)!;
    g.cards.forEach((c) => list[way === "joined" || way === "left" ? way : "other"].add(withLevel(c[0])));
  }
const overview = [...perList]
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([what, { joined, left, other }]) =>
    [what, joined.size ? `+${joined.size} ${names(joined)}` : "", left.size ? `-${left.size} ${names(left)}` : "", other.size ? `~${other.size} ${names(other)}` : ""].filter(Boolean).join(" | "),
  );

if (!groups.length && !removed.length) {
  await rm(FILE, { force: true });
  console.log(`Nothing moved: the tags, the compounds and ${kept.reduce((n, w) => n + w.lists.length, 0)} lists of ${kept.length} widgets are as released.`);
} else {
  await writeFile(
    FILE,
    [
      "# What this change moves",
      "",
      `${toJudge} moves, ${groups.reduce((n, g) => n + g.cards.length, 0)} cards that moved, against the last release.`,
      "",
      "For each one ask: is the card right where it is now? A card that joined and belongs, or left and never",
      `belonged, is a fix: tick it, \`[x]\`, and say why after the line if it isn't plain. Ticking "${ALL}"`,
      "ticks the group. Leave a wrong one empty, fix the tag, compound or widget, and run `yarn changes` again:",
      "ticks stay. `yarn release` goes through once every move is ticked.",
      "",
      ...(removed.length ? ["## Removed and renamed", "", ...removed, ""] : []),
      ...(overview.length ? ["## Each list", "", ...overview.map((l) => `- ${l}`), ""] : []),
      ...(sections.length ? [sections.join("\n\n"), ""] : []),
    ].join("\n"),
  );
  for (const [id] of gone) console.log(`  ${isCompound(id) ? "compound" : "tag"} ${id} is ${renamed.has(id) ? `now ${nameNow(id)}` : "removed"}`);
  for (const { old, name, tags } of parameterRenames) console.log(`  parameter ${old} of ${tags.join(", ")} is now ${name}`);
  if (overview.length) console.log(overview.slice(0, 40).map((l) => `  ${l.replaceAll("**", "")}`).join("\n"));
  if (overview.length > 40) console.log(`  … ${overview.length - 40} more lists`);
  console.log(`\n${toJudge} moves to judge, ${open.length} not ticked yet: read changes.md`);
}
if (accept) {
  if (open.length) {
    console.error(`✗ Not released. Still to judge: ${open.slice(0, 5).join("; ")}${open.length > 5 ? `; and ${open.length - 5} more` : ""}`);
    process.exit(1);
  }
  await saveWidgets(now);
  await rm(FILE, { force: true });
}
