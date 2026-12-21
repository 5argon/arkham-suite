/**
 * Find cards by their text: each card whose text matches, the sentences that do, and its tags. The view to
 * see which cards a wording reaches, and which of them a tag already has or lacks.
 *
 *   node ./script/find.ts "<regex>" [--with <id>] [--without <id>] [--brief]
 *
 *   The regex is matched without regard to case, against the text in the pack files.
 *   --with      only cards that have this tag or compound; `deck-search-*` takes any tag named so. Repeatable.
 *   --without   only cards that lack it. Repeatable.
 *   --brief     one line per card
 *
 * "Commit only to" --without "commit-during-*" lists the commit restrictions that no commit-during tag has.
 * Printings with the same text are one entry, their codes together.
 */
import { isBaseTagType, isCompoundTagType, namePatternFits, resolveCompounds, type BaseTag } from "../src/index.ts";
import { loadCorpus, type CorpusCard, type CorpusTag } from "./lib.ts";

const argv = process.argv.slice(2);
const valuesOf = (name: string): string[] => argv.flatMap((a, i) => (argv[i - 1] === name ? [a] : []));
const withIds = valuesOf("--with");
const withoutIds = valuesOf("--without");
const brief = argv.includes("--brief");
const [pattern] = argv.filter((a, i) => !a.startsWith("--") && !["--with", "--without"].includes(argv[i - 1]));
if (!pattern) {
  console.error('Usage: node script/find.ts "<regex>" [--with <id>] [--without <id>] [--brief]');
  process.exit(1);
}
for (const id of [...withIds, ...withoutIds])
  if (!id.includes("*") && !isBaseTagType(id) && !isCompoundTagType(id)) {
    console.error(`There is no tag or compound "${id}".`);
    process.exit(1);
  }

const regex = new RegExp(pattern, "i");
const idsOf = (c: CorpusCard): string[] => [...c.tags.map((t) => t.type), ...resolveCompounds(c.tags as BaseTag[])];
const has = (c: CorpusCard, id: string): boolean => idsOf(c).some((own) => namePatternFits(id, own));
/** The sentences of a text, a line break ending one too. */
const sentences = (text: string): string[] => text.split(/\n|(?<=[.!?)])\s+(?=[A-Z"[(<])/).filter(Boolean);
const compact = (t: CorpusTag): string => {
  const rest = Object.entries(t).filter(([k]) => k !== "type");
  return rest.length ? `${t.type}{${rest.map(([k, v]) => `${k}:${typeof v === "string" ? v : JSON.stringify(v)}`).join(",")}}` : t.type;
};

const found = (await loadCorpus()).filter(
  (c) => regex.test(c.text) && withIds.every((id) => has(c, id)) && !withoutIds.some((id) => has(c, id)),
);
const entries = Map.groupBy(found, (c) => `${c.name}\n${c.text}`);
for (const printings of entries.values()) {
  const [c] = printings;
  const level = c.level ? ` (${c.level})` : "";
  console.log(`${printings.map((p) => p.code).join(", ")} ${c.name}${level} [${c.pack}]`);
  if (brief) continue;
  for (const s of sentences(c.text).filter((s) => regex.test(s))) console.log(`    > ${s.trim()}`);
  console.log(`    ${c.tags.map(compact).join(" ") || "(no tags)"}`);
}
console.log(`\n${entries.size} card${entries.size === 1 ? "" : "s"} (${found.length} printings)`);
