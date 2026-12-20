/**
 * apply-tag-ops: apply a batch of card-level tag edits (the output of a review) to the pack files.
 *
 *   node ./script/apply-tag-ops.ts <ops.json> [--check]
 *
 *   --check   validate only (no writes): every op must name a real card, every removed / replaced tag must
 *             be on it, every added tag must be new, exist and have the right parameters
 *
 * ops.json is an array of:
 *   {
 *     "code": "01565",            // a card code, or "*" = every card that carries the `from` tag
 *     "name": "Ward of Protection", // optional guard: must match the card's name
 *     "note": "why",              // optional, echoed in the log
 *     "add":     [{ "type": "cancel-encounter-effect" }],
 *     "remove":  [{ "type": "cost-horror-self" }, { "type": "x", "where": { "value": 2 } }],
 *     "replace": [{ "from": { "type": "chaos-modifier", "where": { "treatAs": 0 } },
 *                   "to": [{ "type": "chaos-ignore-modifier" }] }]
 *   }
 * A `remove` / `from` matcher hits every tag of that type whose parameters include `where`.
 *
 * Run `yarn changes` afterwards and judge the moves.
 */
import { readFile } from "node:fs/promises";
import type { TaggedCard } from "../src/index.ts";
import { assertTag, loadCorpus, sameTag, type CorpusCard, type CorpusTag } from "./lib.ts";
import { loadPack, savePack } from "./packs.ts";

type Matcher = { type: string; where?: Record<string, unknown> };
type Op = {
  code: string;
  name?: string;
  note?: string;
  add?: CorpusTag[];
  remove?: Matcher[];
  replace?: { from: Matcher; to: CorpusTag[] }[];
};

const argv = process.argv.slice(2);
const check = argv.includes("--check");
const opsPath = argv.find((a) => !a.startsWith("--"));
if (!opsPath) {
  console.error("Usage: node script/apply-tag-ops.ts <ops.json> [--check]");
  process.exit(1);
}
const ops = JSON.parse(await readFile(opsPath, "utf8")) as Op[];

const corpus = await loadCorpus();
const byCode = new Map(corpus.map((c) => [c.code, c]));
const matches = (t: CorpusTag, m: Matcher) => t.type === m.type && Object.entries(m.where ?? {}).every(([k, v]) => sameTag(t[k], v));
const show = (tags: object[]) => tags.map((t) => JSON.stringify(t)).join(", ");

/** The edited cards: the tags they end up with, and what was done to them. */
const edited = new Map<string, { card: CorpusCard; tags: CorpusTag[]; log: string[] }>();
const errors: string[] = [];

for (const [n, op] of ops.entries()) {
  const at = `op #${n + 1} (${op.code})`;
  for (const t of [...(op.add ?? []), ...(op.replace ?? []).flatMap((r) => r.to)])
    try {
      assertTag(t);
    } catch (e) {
      errors.push(`${at}: ${(e as Error).message}`);
    }
  const every = op.code === "*";
  const wanted = [...(op.remove ?? []), ...(op.replace ?? []).map((r) => r.from)];
  const targets = every ? corpus.filter((c) => wanted.some((m) => c.tags.some((t) => matches(t, m)))) : [byCode.get(op.code)].filter((c) => c !== undefined);
  if (!targets.length) errors.push(`${at}: ${every ? "no card carries the matched tag" : "no such card code"}`);
  for (const card of targets) {
    if (op.name && !every && op.name !== card.name) {
      errors.push(`${at}: code ${card.code} is "${card.name}", not "${op.name}"`);
      continue;
    }
    const edit = edited.get(card.code) ?? { card, tags: card.tags, log: [] };
    edited.set(card.code, edit);
    const label = `${card.code} ${card.name}`;
    for (const m of op.remove ?? []) {
      const gone = edit.tags.filter((t) => matches(t, m));
      if (!gone.length && !every) errors.push(`${at}: ${label} has no ${JSON.stringify(m)} to remove`);
      if (!gone.length) continue;
      edit.tags = edit.tags.filter((t) => !gone.includes(t));
      edit.log.push(`- ${show(gone)}`);
    }
    for (const { from, to } of op.replace ?? []) {
      const i = edit.tags.findIndex((t) => matches(t, from));
      if (i < 0) {
        if (!every) errors.push(`${at}: ${label} has no ${JSON.stringify(from)} to replace`);
        continue;
      }
      edit.log.push(`~ ${show([edit.tags[i]])} → ${show(to)}`);
      edit.tags = edit.tags.toSpliced(i, 1, ...to);
    }
    for (const t of op.add ?? []) {
      if (edit.tags.some((x) => sameTag(x, t))) {
        errors.push(`${at}: ${label} already has ${JSON.stringify(t)}`);
        continue;
      }
      edit.tags = [...edit.tags, t];
      edit.log.push(`+ ${JSON.stringify(t)}${op.note ? `   (${op.note})` : ""}`);
    }
  }
}

for (const { card, log } of edited.values()) {
  console.log(`${card.code} ${card.name} [${card.pack}]`);
  for (const l of log) console.log(`  ${l}`);
}
if (errors.length) {
  console.error(`\n✗ ${errors.length} problem(s):\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`\n${edited.size} card(s), ${ops.length} op(s): ${check ? "check passed, nothing written" : "applying"}`);
if (check) process.exit(0);

const packs = [...new Set([...edited.values()].map((e) => e.card.pack))].sort();
for (const pack of packs)
  await savePack(pack, (await loadPack(pack)).map((c) => ({ ...c, tags: (edited.get(c.code)?.tags as TaggedCard["tags"]) ?? c.tags })));
console.log(`Wrote ${packs.join(", ")}. Next: yarn changes.`);
