/**
 * Build reference/_taxonomy-digest.md, everything decided so far in one file, for agents tagging many
 * cards. Category by category: the definitions as written (each parameter explained), then for every compound and
 * tag its whole description, its members (the precedent to cite), and the rulings on it.
 *
 *   node ./script/build-digest.ts [--exclude code,code,…] [--bare] [--out path]
 *
 *   --exclude   leave these card codes out of the members, so a sampled card isn't its own precedent
 *   --bare      definitions and descriptions only
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { compoundTags, plainText, resolveCompounds, tagCategories, type BaseTag } from "../src/index.ts";
import { flagValue, loadCorpus, loadRulings, loadTexts, referenceDir, srcDir, categoryIds, type CorpusCard } from "./lib.ts";

const argv = process.argv.slice(2);
const bare = argv.includes("--bare");
const exclude = new Set((flagValue(argv, "--exclude") ?? "").split(",").filter(Boolean));
const outPath = flagValue(argv, "--out") ?? join(referenceDir, "_taxonomy-digest.md");

const cards = (await loadCorpus({ derived: true })).filter((c) => !exclude.has(c.code));
const members = new Map<string, CorpusCard[]>();
for (const c of cards)
  for (const id of new Set([...c.tags.map((t) => t.type), ...resolveCompounds(c.tags as BaseTag[])])) (members.get(id) ?? members.set(id, []).get(id)!).push(c);
const rulings = await loadRulings();
const { categories } = await loadTexts();

const snippet = (text: string, max = 170) => {
  const line = text.replace(/\s*\n\s*/g, " | ");
  return line.length > max ? `${line.slice(0, max)}…` : line;
};
const named = (c: CorpusCard) => `${c.name} (${c.code})`;

const lines = ["# Tag digest", "", "Built by script/build-digest.ts. Don't propose a tag that is here already."];
if (!bare) lines.push("", "## Rulings on everything", "", ...rulings.general.map((r) => `- ${r}`));
for (const category of categoryIds) {
  const text = categories[category];
  const about = (id: string) => {
    const { short = "", long = "" } = text.tags[id] ?? {};
    const of = members.get(id) ?? [];
    lines.push("", `### ${id} (${of.length} cards)`, "", plainText(short) || "(no description)", ...(long ? ["", plainText(long)] : []));
    if (bare) return;
    const compound = id.startsWith("c-");
    lines.push("");
    if (!of.length) lines.push("No card yet: the first one needs extra scrutiny.");
    else if (compound) lines.push(`Cards: ${of.map(named).join(", ")}`);
    else {
      lines.push(...of.slice(0, 3).map((c) => `MEMBER: ${named(c)} "${snippet(c.text)}"`));
      if (of.length > 3) lines.push(`and ${of.length - 3} more: ${of.slice(3, 10).map(named).join(", ")}${of.length > 10 ? ", …" : ""}`);
    }
    lines.push(...rulings.of(id));
  };
  const source = async (folder: string) => (await readFile(join(srcDir, folder, `${category}.ts`), "utf8")).trimEnd();
  lines.push("", `## ${text.name}`, "", "```ts", await source("tags"), "```");
  for (const [prefix, ids] of Object.entries(tagCategories[category])) {
    lines.push("", `**${prefix}**: ${plainText([text.prefixes[prefix]?.short, text.prefixes[prefix]?.long].filter(Boolean).join("\n\n"))}`);
    for (const id of Object.keys(ids)) about(id);
  }
  const compounds = compoundTags.filter((c) => c.category === category);
  if (compounds.length) lines.push("", "Compounds. Tags that land a card in one put it on that list: check it belongs.", "", "```ts", await source("compounds"), "```");
  for (const c of compounds) about(c.type);
}
const out = `${lines.join("\n")}\n`;
await writeFile(outPath, out);
console.log(`Wrote ${outPath} (${members.size} tags and compounds on ${cards.length} cards, ${out.length} chars${bare ? ", bare" : ""}${exclude.size ? `, ${exclude.size} cards left out` : ""})`);
