/**
 * Check the taboo boxes against the latest taboo list: each tagged card the list changes the text of has
 * a box (`taboo`) written against that very change, its note word for word, and no box is left for a
 * change the list no longer makes. A box is the whole card again, never an edit, so a new note means the
 * card is tagged again. Changes to experience, Exceptional or the deck limit change no tag and need none.
 *
 * Reads starter's taboos.json, the copy of upstream's that the sites ship, and the BUILT package, so run
 * `yarn build` first.
 *
 *   node ./script/check-taboo.ts [--list]
 *
 *   --list   print every change still to box, with its note, for a tagging pass
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { allTaggedCards } from "../dist/tagged-cards/index.js";
import { root } from "./lib.ts";
import { loadPrintings } from "./printings.ts";

interface TabooCard {
  code: string;
  /** The note of a text change, when the list makes one. */
  text?: string;
}
interface TabooList {
  code: string;
  name: string;
  date_start: string;
  cards: TabooCard[] | string;
}

const lists = JSON.parse(
  await readFile(join(root, "..", "starter", "src", "lib", "data", "taboos.json"), "utf8"),
) as TabooList[];
const latest = [...lists].sort((a, b) => (a.date_start < b.date_start ? -1 : 1)).at(-1)!;
const changes = (typeof latest.cards === "string" ? (JSON.parse(latest.cards) as TabooCard[]) : latest.cards).filter(
  (c) => c.text,
);

const { originalOf } = await loadPrintings();
const tagged = new Map(allTaggedCards.map((c) => [c.code, c]));
/** The tagged card a list's code means: that printing, else the one it reprints. */
const cardOf = (code: string) => tagged.get(code) ?? tagged.get(originalOf(code));

const missing: string[] = [];
const stale: string[] = [];
const changed = new Set<string>();
for (const { code, text } of changes) {
  const card = cardOf(code);
  // A weakness is never tagged, and a card not tagged yet has nothing to box.
  if (!card || card.subtype) continue;
  changed.add(card.code);
  const line = `${card.name} (${card.code})\n    ${text}`;
  if (!card.taboo) missing.push(line);
  else if (card.taboo.change !== text) stale.push(`${line}\n    box written against: ${card.taboo.change}`);
}
const leftover = allTaggedCards
  .filter((c) => c.taboo && !changed.has(c.code))
  .map((c) => `${c.name} (${c.code})`);

console.log(
  `${latest.name} (${latest.date_start}): ${changed.size} tagged cards with a text change, ` +
    `${changed.size - missing.length - stale.length} boxed, ${missing.length} without a box, ` +
    `${stale.length} boxed against another change, ${leftover.length} boxed with no change left.`,
);
if (process.argv.includes("--list") || missing.length + stale.length + leftover.length <= 20) {
  for (const [title, items] of [
    ["Without a box", missing],
    ["Boxed against another change", stale],
    ["Boxed, but the list no longer changes the text", leftover],
  ] as const)
    if (items.length) console.log(`\n${title}:\n  ${items.join("\n  ")}`);
}
if (missing.length + stale.length + leftover.length) process.exit(1);
