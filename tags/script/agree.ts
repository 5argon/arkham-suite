/**
 * Compare two independent taggings of the same cards. What both gave goes into one ops file for
 * `yarn apply-ops`; what only one gave is printed, for a person or a third reader to settle.
 *
 *   node ./script/agree.ts <a.json> <b.json> [--out agreed.json]
 *
 * Each file is an ops array as `yarn apply-ops` takes it: `[{ code, name, note?, add: [{ type, … }] }]`.
 */
import { readFile, writeFile } from "node:fs/promises";
import { flagValue, loadCorpus } from "./lib.ts";

interface Op {
  code: string;
  name?: string;
  note?: string;
  add?: { type: string; [arg: string]: unknown }[];
}
const argv = process.argv.slice(2);
const out = flagValue(argv, "--out") ?? "agreed.json";
const files = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--out");
if (files.length !== 2) {
  console.error("usage: node script/agree.ts <a.json> <b.json> [--out agreed.json]");
  process.exit(1);
}
const [a, b] = await Promise.all(
  files.map(async (f) => Map.groupBy(JSON.parse(await readFile(f, "utf8")) as Op[], (op) => op.code)),
);
/** The tag with its arguments in order, so two that say the same compare equal. */
const keyOf = (tag: object): string => JSON.stringify(Object.fromEntries(Object.entries(tag).sort(([x], [y]) => x.localeCompare(y))));
const tagsOf = (ops: Op[] = []) => new Map(ops.flatMap((op) => op.add ?? []).map((t) => [keyOf(t), t]));
const show = (tag: { type: string }): string => {
  const { type, ...args } = tag;
  return Object.keys(args).length ? `${type} ${JSON.stringify(args)}` : type;
};

const names = new Map((await loadCorpus()).map((c) => [c.code, c.name]));
const agreed: Op[] = [];
let [both, apart] = [0, 0];
for (const code of new Set([...a.keys(), ...b.keys()])) {
  const [mine, theirs] = [tagsOf(a.get(code)), tagsOf(b.get(code))];
  const shared = [...mine].filter(([k]) => theirs.has(k)).map(([, t]) => t);
  const onlyA = [...mine].filter(([k]) => !theirs.has(k)).map(([, t]) => t);
  const onlyB = [...theirs].filter(([k]) => !mine.has(k)).map(([, t]) => t);
  both += shared.length;
  apart += onlyA.length + onlyB.length;
  if (shared.length) agreed.push({ code, name: names.get(code), add: shared });
  if (!onlyA.length && !onlyB.length) continue;
  console.log(`\n${names.get(code) ?? "?"} (${code}): both gave ${shared.map((t) => t.type).join(", ") || "nothing in common"}`);
  for (const [who, only, notes] of [["A", onlyA, a.get(code)], ["B", onlyB, b.get(code)]] as const) {
    for (const t of only) console.log(`  only ${who}: ${show(t)}`);
    const note = notes?.map((op) => op.note).filter(Boolean).join(" ");
    if (only.length && note) console.log(`    ${who} says: ${note}`);
  }
}
await writeFile(out, JSON.stringify(agreed, null, 1) + "\n");
console.log(`\n${both} tags both gave, in ${out}. ${apart} that only one gave, to settle above.`);
