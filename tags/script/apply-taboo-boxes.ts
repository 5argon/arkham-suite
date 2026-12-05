/**
 * apply-taboo-boxes — write taboo boxes (`TaggedCard.taboo`) into the typed pack files from plain data,
 * the way apply-tag-ops writes tags: every tag is a plain object in the cards.json shape, rendered to its
 * TS expression, so nobody hand-types enum names. The box's `change` is not given: it is the latest taboo
 * list's note for the card, copied word for word, so `yarn check-taboo` passes for what is written.
 *
 *   node ./script/apply-taboo-boxes.ts <boxes.json> [--check]
 *
 *   --check   validate only (no writes): every card exists, has a text change in the latest list, and
 *             every tag renders
 *
 * boxes.json is an array of:
 *   { "code": "04110", "name": "Counterspell",          // name is a guard
 *     "text": "<the whole text under the change>",
 *     "tags": [{ "type": "cancel-chaos" }, …] }         // ALL hand-written tags under the change
 * or { "code": "…", "name": "…", "same": true }         // the change leaves every tag as it was
 * A box replaces one the card already has. Tags read off the text (ability-*, keyword-*, a bold action)
 * are not written: they come from `text`.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { loadTagDefs, root, srcDir, tagExpression, type CorpusTag } from "./lib.ts";
import { loadPrintings } from "./printings.ts";

interface Box {
  code: string;
  name?: string;
  same?: true;
  text?: string;
  tags?: CorpusTag[];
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
  await readFile(join(root, "..", "starter", "src", "lib", "data", "taboos.json"), "utf8"),
) as { date_start: string; cards: { code: string; text?: string }[] | string }[];
const latest = [...lists].sort((a, b) => (a.date_start < b.date_start ? -1 : 1)).at(-1)!;
const latestCards = typeof latest.cards === "string" ? (JSON.parse(latest.cards) as { code: string; text?: string }[]) : latest.cards;
const { originalOf } = await loadPrintings();
const noteOf = new Map<string, string>();
// A card's own note first; the original's code only stands in for a printing the list doesn't name.
for (const c of latestCards) if (c.text) noteOf.set(c.code, c.text);
for (const c of latestCards) if (c.text && !noteOf.has(originalOf(c.code))) noteOf.set(originalOf(c.code), c.text);

const defs = await loadTagDefs();
const packDir = join(srcDir, "tagged-cards");
const { readdir } = await import("node:fs/promises");
const packs = (await readdir(packDir)).filter((f) => f.endsWith(".ts") && f !== "index.ts");
const sources = new Map<string, string>();
for (const f of packs) sources.set(f, await readFile(join(packDir, f), "utf8"));

/** Find the matching close for the open bracket at `open`, ignoring string literals. */
function matching(src: string, open: number): number {
  const [o, c] = src[open] === "[" ? ["[", "]"] : ["{", "}"];
  let depth = 0;
  let quote: string | null = null;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") quote = ch;
    else if (ch === o) depth++;
    else if (ch === c && --depth === 0) return i;
  }
  throw new Error("unbalanced");
}

const errors: string[] = [];
let written = 0;
for (const box of boxes) {
  const pack = [...sources.keys()].find((f) => sources.get(f)!.includes(`    code: ${JSON.stringify(box.code)},\n`));
  if (!pack) {
    errors.push(`${box.code}: no tagged card`);
    continue;
  }
  let src = sources.get(pack)!;
  const at = src.indexOf(`    code: ${JSON.stringify(box.code)},\n`);
  const name = /\n\s{4}name: ("(?:[^"\\]|\\.)*"),/.exec(src.slice(at));
  if (box.name && name && JSON.parse(name[1]) !== box.name) {
    errors.push(`${box.code}: is ${JSON.parse(name[1])}, not ${box.name}`);
    continue;
  }
  const change = noteOf.get(box.code) ?? noteOf.get(originalOf(box.code));
  if (!change) {
    errors.push(`${box.code}: the latest taboo list makes no text change to it`);
    continue;
  }
  let rendered: string;
  try {
    rendered = box.same
      ? `{ change: ${JSON.stringify(change)}, same: true }`
      : `{\n      change: ${JSON.stringify(change)},\n      text: ${JSON.stringify(box.text ?? "")},\n      tags: [\n${(box.tags ?? [])
          .map((t) => `        ${tagExpression(t, defs)},`)
          .join("\n")}\n      ],\n    }`;
    if (!box.same && !box.text) throw new Error("a box needs the whole text, or same: true");
  } catch (e) {
    errors.push(`${box.code}: ${(e as Error).message}`);
    continue;
  }
  // After the card's tags: replace its box, or add one.
  const tagsOpen = src.indexOf("tags: [", at) + "tags: ".length;
  const tagsClose = matching(src, tagsOpen);
  const rest = src.slice(tagsClose);
  const existing = /^\],\n\s{4}taboo: \{/.exec(rest);
  if (existing) {
    const open = tagsClose + existing[0].length - 1;
    src = src.slice(0, open) + rendered + src.slice(matching(src, open) + 1);
  } else {
    src = src.slice(0, tagsClose + 2) + `\n    taboo: ${rendered},` + src.slice(tagsClose + 2);
  }
  // Import every tag-type enum the box uses.
  for (const m of rendered.matchAll(/\b(TagType[A-Za-z0-9]+)\b/g))
    if (!new RegExp(`^  ${m[1]},$`, "m").test(src)) src = src.replace("import {\n", `import {\n  ${m[1]},\n`);
  for (const e of ["BasicAction", "SkillType", "SkillIcon"])
    if (new RegExp(`\\b${e}\\.`).test(rendered) && !new RegExp(`import \\{[^}]*\\b${e}\\b[^}]*\\} from "../kohaku.js"`).test(src))
      errors.push(`${box.code}: uses ${e}; import it in ${pack} by hand`);
  sources.set(pack, src);
  written++;
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
if (!check) for (const [f, src] of sources) await writeFile(join(packDir, f), src);
console.log(`${check ? "Checked" : "Wrote"} ${written} taboo boxes.`);
