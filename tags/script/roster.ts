/**
 * Print what tags or compounds mean and who carries them: description, parameters, rulings, and the member
 * cards with their text. The view to check a tag before using it, or to judge its whole membership.
 *
 *   node ./script/roster.ts <tag-id | c-compound-id> [more ids…] [--head 5] [--where '{"action":"fight"}'] [--by action] [--brief]
 *
 *   --head    only the first members, by different names
 *   --where   only members whose tag parameters include these values (tags only)
 *   --by      how the members split by a parameter's values, and how many leave it out (tags only)
 *   --brief   one line per card, no text
 *
 * A compound also shows how many cards each member tag pulls in, and which of them pulled in each card.
 */
import { compoundTags, compoundTagsContaining, isCompoundTagType, isBaseTagType, memberMatches, placeOfBaseTag, plainText, type BaseTag } from "../src/index.ts";
import { parametersLine, flagValue, loadCorpus, loadRulings, loadTexts, noteOf, type CorpusTag } from "./lib.ts";

const argv = process.argv.slice(2);
const brief = argv.includes("--brief");
const head = Number(flagValue(argv, "--head") ?? Infinity);
const whereRaw = flagValue(argv, "--where");
const by = flagValue(argv, "--by");
const where = whereRaw ? (JSON.parse(whereRaw) as Record<string, unknown>) : undefined;
const ids = argv.filter((a, i) => !a.startsWith("--") && !["--where", "--head", "--by"].includes(argv[i - 1]));
if (!ids.length) {
  console.error("Usage: node script/roster.ts <tag-id | c-compound-id> [more ids…] [--head N] [--where '{…}'] [--by <parameter>] [--brief]");
  process.exit(1);
}

const corpus = await loadCorpus();
const words = await loadTexts();
const rulings = await loadRulings();
const text = (s: string) => s.replace(/\s*\n\s*/g, " | ");
const args = (t: CorpusTag) => {
  const e = Object.entries(t).filter(([k]) => k !== "type");
  return e.length ? ` {${e.map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(", ")}}` : "";
};
const whereOk = (t: CorpusTag) =>
  !where || Object.entries(where).every(([k, v]) => JSON.stringify(t[k]) === JSON.stringify(v));
/** The first rows of different card names, and how many are left out. */
function firstOf<T>(rows: T[], nameOf: (row: T) => string): { shown: T[]; more: number } {
  const names = new Set<string>();
  const shown = rows.filter((r) => names.size < head && !names.has(nameOf(r)) && names.add(nameOf(r)));
  return head === Infinity ? { shown: rows, more: 0 } : { shown, more: rows.length - shown.length };
}
const printWords = (id: string) => {
  const { short, long } = words.tag(id);
  console.log(`  ${plainText(short) || "(no description)"}`);
  if (long) console.log(`  ${plainText(long).replace(/\n+/g, "\n  ")}`);
};
const printRulings = (id: string) => rulings.of(id).forEach((line) => console.log(`  ${line}`));
/** Each value of the parameter with the cards that have it, a value of several words counted once for each. */
function printSplit(rows: { c: { name: string }; t: CorpusTag }[], parameter: string): void {
  const split = new Map<string, Set<string>>();
  for (const { c, t } of rows) {
    const value = t[parameter];
    const words = value === undefined ? ["(left out)"] : Array.isArray(value) ? value.map(String) : [typeof value === "string" ? value : JSON.stringify(value)];
    for (const w of words) (split.get(w) ?? split.set(w, new Set()).get(w)!).add(c.name);
  }
  console.log(`  by ${parameter}:`);
  for (const [value, names] of [...split].sort(([, a], [, b]) => b.size - a.size)) {
    const shown = [...names].slice(0, 8).join(", ");
    console.log(`    ${value}: ${names.size} name${names.size === 1 ? "" : "s"}: ${shown}${names.size > 8 ? `, and ${names.size - 8} more` : ""}`);
  }
}

function print(id: string): void {
  if (id.startsWith("c-")) {
    const def = compoundTags.find((c) => c.type === id);
    if (!def || !isCompoundTagType(id)) {
      console.error(`No compound "${id}"`);
      process.exitCode = 1;
      return;
    }
    const rows = corpus
      .map((c) => ({ c, via: def.tags.filter((m) => c.tags.some((t) => memberMatches(m, t as BaseTag, c.tags as BaseTag[]))) }))
      .filter((r) => r.via.length);
    console.log(`${id}: ${rows.length} cards / ${new Set(rows.map((r) => r.c.name)).size} names`);
    printWords(id);
    printRulings(id);
    console.log();
    for (const m of def.tags) {
      const n = rows.filter((r) => r.via.includes(m)).length;
      console.log(`  member ${JSON.stringify(m)} → ${n} card${n === 1 ? "" : "s"}`);
    }
    console.log();
    const { shown, more } = firstOf(rows, (r) => r.c.name);
    for (const { c, via } of shown) {
      const label = via.map((m) => (typeof m === "string" ? m : JSON.stringify(m))).join(" + ");
      console.log(`${c.code} ${c.name} [${c.pack}] ← ${label}`);
      if (!brief) console.log(`    ${text(c.text)}`);
    }
    if (more) console.log(`… and ${more} more`);
  } else {
    if (!isBaseTagType(id)) {
      console.error(`No tag "${id}"`);
      process.exitCode = 1;
      return;
    }
    const rows = corpus.flatMap((c) => c.tags.filter((t) => t.type === id && whereOk(t)).map((t) => ({ c, t })));
    console.log(`${id}: ${rows.length} tags on ${new Set(rows.map((r) => r.c.name)).size} names`);
    printWords(id);
    if (parametersLine(id)) console.log(`  parameters (src/tags/${placeOfBaseTag(id).category}.ts says more): ${parametersLine(id)}`);
    const inCompounds = compoundTagsContaining(id).map((c) => c.type);
    console.log(`  compounds: ${inCompounds.join(", ") || "(none)"}`);
    printRulings(id);
    // Every member's note, even past --head: each says why that card has the tag the way it does.
    for (const { c, t } of rows) {
      const note = noteOf(c, t);
      if (note) console.log(`  NOTE on ${c.name} (${c.code})${args(t)}: ${note}`);
    }
    if (by) printSplit(rows, by);
    console.log();
    const { shown, more } = firstOf(rows, (r) => r.c.name);
    for (const { c, t } of shown) {
      console.log(`${c.code} ${c.name} [${c.pack}]${args(t)}`);
      if (!brief) console.log(`    ${text(c.text)}`);
    }
    if (more) console.log(`… and ${more} more`);
  }
}

ids.forEach((id, i) => {
  if (i) console.log();
  print(id);
});
