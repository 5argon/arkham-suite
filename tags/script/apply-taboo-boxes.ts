/**
 * apply-taboo-boxes: write taboo boxes (`TaggedCard.taboo`) into the pack files. The box's `change` is not
 * given: it is the latest taboo list's note for the card, copied word for word, so `yarn check-taboo`
 * passes for what is written.
 *
 *   node ./script/apply-taboo-boxes.ts <boxes.json> [--check]
 *
 *   --check   validate only (no writes): every card exists, has a text change in the latest list, and
 *             every tag exists and has the right parameters
 *
 * boxes.json is an array of:
 *   { "code": "04110", "name": "Counterspell",          // name is a guard
 *     "text": "<the whole text under the change>",
 *     "tags": [{ "type": "cancel-chaos" }, …] }         // ALL hand-written tags under the change
 * or { "code": "…", "name": "…", "same": true }         // the change leaves every tag as it was
 * or { "code": "…", "name": "…", "remove": true }       // the list no longer changes the card's text
 * A box replaces one the card already has. Tags read off the text (ability-*, keyword-*, a bold action)
 * need not be in `tags`: they are added from `text`.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { withTextTags } from "../src/derived.ts";
import type { CardUpgrade, BaseTag, TaggedCard } from "../src/index.ts";
import { assertTag, loadCorpus, type CorpusTag } from "./lib.ts";
import { loadPack, savePack } from "./packs.ts";
import { cardDataDir } from "./paths.ts";
import { loadPrintings } from "./printings.ts";

interface Box {
  code: string;
  name?: string;
  same?: true;
  remove?: true;
  text?: string;
  tags?: CorpusTag[];
  /** A customizable card's upgrades, when the change rewrites them. */
  upgrades?: CardUpgrade[];
}

const argv = process.argv.slice(2);
const check = argv.includes("--check");
const input = argv.find((a) => !a.startsWith("--"));
if (!input) {
  console.error("usage: node apply-taboo-boxes.ts <boxes.json> [--check]");
  process.exit(1);
}
const boxes = JSON.parse(await readFile(input, "utf8")) as Box[];

// The latest list's change notes, by code and by the original printing.
const lists = JSON.parse(
  await readFile(join(cardDataDir, "taboos.json"), "utf8"),
) as { date_start: string; cards: { code: string; text?: string }[] | string }[];
const latest = [...lists].sort((a, b) => (a.date_start < b.date_start ? -1 : 1)).at(-1)!;
const latestCards = typeof latest.cards === "string" ? (JSON.parse(latest.cards) as { code: string; text?: string }[]) : latest.cards;
const { originalOf } = await loadPrintings();
const noteOf = new Map<string, string>();
// A card's own note first; the original's code only stands in for a printing the list doesn't name.
for (const c of latestCards) if (c.text) noteOf.set(c.code, c.text);
for (const c of latestCards) if (c.text && !noteOf.has(originalOf(c.code))) noteOf.set(originalOf(c.code), c.text);

const errors: string[] = [];
const written = new Map<string, TaggedCard["taboo"]>();
const byCode = new Map((await loadCorpus()).map((c) => [c.code, c]));
for (const box of boxes) {
  const card = byCode.get(box.code);
  const change = noteOf.get(box.code) ?? noteOf.get(originalOf(box.code));
  try {
    if (!card) throw new Error("no tagged card");
    if (box.name && card.name !== box.name) throw new Error(`is ${card.name}, not ${box.name}`);
    if (box.remove) {
      if (!card.taboo) throw new Error("has no box");
      written.set(box.code, undefined);
      continue;
    }
    if (!change) throw new Error("the latest taboo list makes no text change to it");
    if (box.same) {
      written.set(box.code, { change, same: true });
      continue;
    }
    if (!box.text) throw new Error("a box needs the whole text, or same: true");
    for (const t of box.tags ?? []) assertTag(t);
    const tags = withTextTags({ ...(card as unknown as TaggedCard), text: box.text, tags: (box.tags ?? []) as BaseTag[], upgrades: box.upgrades ?? card.upgrades });
    written.set(box.code, { change, text: box.text, tags, ...(box.upgrades ? { upgrades: box.upgrades } : {}) });
  } catch (e) {
    errors.push(`${box.code}: ${(e as Error).message}`);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
if (!check)
  for (const pack of new Set([...written.keys()].map((code) => byCode.get(code)!.pack)))
    await savePack(pack, (await loadPack(pack)).map((c) => (written.has(c.code) ? { ...c, taboo: written.get(c.code) } : c)));
console.log(`${check ? "Checked" : "Wrote"} ${written.size} taboo boxes.`);
