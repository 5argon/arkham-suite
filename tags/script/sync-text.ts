/**
 * Take the card database's wording for every tagged card whose text has changed since it was tagged
 * (lint `text-drift`). Shows each change; `--write` puts the new text in the pack files, with the tags it
 * now reads (lint `text-tags` names one it no longer does). Re-read the card's tags against the new text before writing.
 *
 *   node ./script/sync-text.ts [--write]
 */
import { changedText, comparableText, loadCardText, loadCorpus } from "./lib.ts";
import { withTextTags } from "../src/derived.ts";
import { loadPack, savePack } from "./packs.ts";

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
for (const pack of packs) await savePack(
    pack,
    (await loadPack(pack)).map((c) => {
      const text = changes.get(pack)!.get(c.code);
      return text === undefined ? c : { ...c, text, tags: withTextTags({ ...c, text }) };
    }),
  );
console.log(`Took the new text of ${count} card(s) in ${packs.join(", ")}.`);
