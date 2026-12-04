/**
 * Check the tags against reference/acceptance.json: lists of cards that were judged by hand, or read off
 * the card text, before tags replaced them in a consumer. Every expectation names the tags or compounds
 * that must bring up exactly its cards among those judged; cards newer than the lists are free to join.
 *
 *   node ./script/check-acceptance.ts
 *
 * Reads the BUILT package, so run `yarn build` first. Exit code 1 when any list differs.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resolveCompounds } from "../dist/index.js";
import { loadCorpus, referenceDir, root } from "./lib.ts";
import { loadPrintings } from "./printings.ts";

interface Expectation {
  id: string;
  /** What uses it. */
  for: string;
  /** A card needs one of these tags or compounds. */
  anyOf: string[];
  /** A card with one of these is out. */
  noneOf?: string[];
  /** Only cards of this trait. */
  trait?: string;
  /** Cards of this trait are in without the tags. */
  orTrait?: string;
  cardTypes?: string[];
  note?: string;
  cards: string[];
}

const { judged, expectations } = JSON.parse(await readFile(join(referenceDir, "acceptance.json"), "utf8")) as {
  judged: string[];
  expectations: Expectation[];
};
const database = JSON.parse(await readFile(join(root, "..", "starter", "src", "lib", "data", "cards.json"), "utf8")) as {
  code: string;
  name: string;
  traits?: string;
  type_code: string;
}[];
const facts = new Map(database.map((c) => [c.code, c]));
const { originalOf } = await loadPrintings();

/** Original printing → every tag and compound id its printings carry. */
const ids = new Map<string, Set<string>>();
for (const c of await loadCorpus({ derived: true })) {
  const original = originalOf(c.code);
  // A modified reprint has its own tags; the original's are what the lists judged.
  if (ids.has(original) && c.code !== original) continue;
  ids.set(original, new Set([...c.tags.map((t) => t.type), ...(resolveCompounds(c.tags as never) as string[])]));
}

let failures = 0;
for (const e of expectations) {
  const brings = (code: string): boolean => {
    const tags = ids.get(code) ?? new Set<string>();
    const card = facts.get(code);
    const hasTrait = (trait: string) => card?.traits?.split(".").some((t) => t.trim() === trait) ?? false;
    if (e.cardTypes && !e.cardTypes.includes(card?.type_code ?? "")) return false;
    if (e.orTrait && hasTrait(e.orTrait)) return true;
    if (e.trait && !hasTrait(e.trait)) return false;
    return e.anyOf.some((t) => tags.has(t)) && !e.noneOf?.some((t) => tags.has(t));
  };
  const want = new Set(e.cards);
  const label = (code: string) => `${facts.get(code)?.name ?? "?"} (${code})`;
  const missing = e.cards.filter((code) => !brings(code)).map(label);
  const extra = judged.filter((code) => !want.has(code) && brings(code)).map(label);
  if (!missing.length && !extra.length) continue;
  failures++;
  console.log(`${e.id} [${e.anyOf.join(" | ")}] for ${e.for}`);
  if (missing.length) console.log(`  missing: ${missing.join(", ")}`);
  if (extra.length) console.log(`  joined:  ${extra.join(", ")}`);
}
console.log(failures ? `${failures} of ${expectations.length} lists differ` : `All ${expectations.length} lists match`);
if (failures) process.exit(1);
