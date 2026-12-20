/**
 * Build reference/_tag-glossary.md, the whole taxonomy in short: one line per tag and compound with its
 * count, parameters and short description, topic by topic. Small enough for an agent to hold whole, where the
 * digest (parameters explained, long descriptions, members, rulings) is not; look a tag up with `yarn roster`
 * when its boundary matters.
 *
 *   node ./script/build-glossary.ts [--out path]
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { compoundTags, plainText, resolveCompounds, tagTopics, type Tag } from "../src/index.ts";
import { parametersLine, flagValue, loadCorpus, loadRulings, loadTexts, referenceDir, topicIds } from "./lib.ts";

const outPath = flagValue(process.argv.slice(2), "--out") ?? join(referenceDir, "_tag-glossary.md");
const { topics } = await loadTexts();

const names = new Map<string, Set<string>>();
for (const c of await loadCorpus({ derived: true }))
  for (const id of [...c.tags.map((t) => t.type), ...resolveCompounds(c.tags as Tag[])]) (names.get(id) ?? names.set(id, new Set()).get(id)!).add(c.name);
const count = (id: string) => names.get(id)?.size ?? 0;

const lines = [
  "# Tag glossary",
  "",
  "Built by script/build-glossary.ts. One line per tag: its name (how many card names have it), the parameters it takes, what it means.",
  "Tags exist so a player can go from a card they know to cards doing the same job, or browse by function.",
  "`yarn roster <id>` has the long description, the rulings and the cards.",
  "",
  "## Rulings on everything",
  "",
  ...(await loadRulings()).general.map((r) => `- ${r}`),
];
let tags = 0;
for (const topic of topicIds) {
  const text = topics[topic];
  const short = (id: string) => plainText(text.tags[id]?.short ?? "") || "(no description)";
  lines.push("", `## ${text.name}`, "");
  for (const c of compoundTags.filter((c) => c.topic === topic)) {
    const members = c.tags.map((m) => (typeof m === "string" ? m : `${m.type}${m.where ? JSON.stringify(m.where) : ""}${m.unless ? ` unless ${JSON.stringify(m.unless)}` : ""}`));
    lines.push(`- \`${c.type}\` (${count(c.type)}): ${short(c.type)} Members: ${members.join(", ")}`);
  }
  for (const [group, ids] of Object.entries(tagTopics[topic])) {
    lines.push("", `### ${group}: ${plainText(text.groups[group]?.short ?? "")}`, "");
    for (const [family, about] of Object.entries(text.tags))
      if (family.startsWith(`${group}-`) && family.endsWith("*")) lines.push(`- \`${family}\`: ${plainText(about.short)}`);
    for (const id of Object.keys(ids)) {
      tags++;
      lines.push(`- \`${id}\` (${count(id)})${parametersLine(id) ? ` {${parametersLine(id)}}` : ""}: ${short(id)}`);
    }
  }
}
const out = `${lines.join("\n")}\n`;
await writeFile(outPath, out);
console.log(`Wrote ${outPath} (${tags} tags, ${compoundTags.length} compounds, ${out.length} chars)`);
