/**
 * Take the card database's wording for every tagged card whose text has changed since it was tagged
 * (lint `text-drift`). Shows each change; `--write` puts the new text in the pack files. Re-read the
 * card's tags against the new text before writing.
 *
 *   node ./script/sync-text.ts [--write]
 *
 * Reads the BUILT corpus, so run `yarn build` first.
 */
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { changedText, comparableText, loadCardText, loadCorpus, root, srcDir } from "./lib.ts";

const write = process.argv.includes("--write");
const cardText = await loadCardText();
const changes = new Map<string, Map<string, string>>(); // pack → code → new text
for (const c of await loadCorpus()) {
  const next = changedText(c.text, cardText.get(c.code));
  if (next === undefined) continue;
  (changes.get(c.pack) ?? changes.set(c.pack, new Map()).get(c.pack)!).set(c.code, next);
  const [was, now] = [comparableText(c.text), comparableText(next)];
  let i = 0;
  while (was[i] === now[i]) i++;
  console.log(`${c.code} ${c.name} [${c.pack}]\n  was: …${was.slice(Math.max(0, i - 30), i + 90)}\n  now: …${now.slice(Math.max(0, i - 30), i + 90)}`);
}
const count = [...changes.values()].reduce((n, m) => n + m.size, 0);
if (!write || !count) {
  console.log(count ? `${count} card(s) worded differently. Re-read their tags, then run again with --write.` : "Every card's text is the card database's.");
  process.exit(0);
}
const packs = [...changes.keys()].sort();
execFileSync("node", [join(root, "script", "sync-worklists.ts"), ...packs], { stdio: "ignore" });
for (const pack of packs) {
  const path = join(root, "json", "untagged", `${pack}.json`);
  const rows = JSON.parse(await readFile(path, "utf8")) as { code: string; text: string }[];
  for (const row of rows) row.text = changes.get(pack)!.get(row.code) ?? row.text;
  await writeFile(path, JSON.stringify(rows, null, 1) + "\n");
  execFileSync("node", [join(root, "script", "assemble-tagged-cards.ts"), path, join(srcDir, "tagged-cards", `${pack}.ts`)], { stdio: "ignore" });
}
console.log(`Took the new text of ${count} card(s) in ${packs.join(", ")}. Next: yarn build.`);
