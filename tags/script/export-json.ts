/**
 * Export the TypeScript-authored tags to the public JSON. Reads the *built* package
 * (`dist/`), so run `yarn build` first. Writes to `json/export/`:
 *
 *   - cards.json          THE public artifact: [{ code, name, text, …stat metadata, tags: RawTag[] }], where
 *                         `tags` MERGES base tags and compound archetypes into one list; compound
 *                         entries are bare `{ type: "c-..." }`. Consumers run `hydrate(cards)`.
 *   - compound-tags.json  the compound DEFINITIONS [{ type, tags }] (reference / tooling).
 *   - tags.json           sorted vocabulary of every distinct base tag `type` used.
 *
 *   node ./script/export-json.ts
 */
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
// Internal module: allTaggedCards is intentionally NOT part of the public API.
import { allTaggedCards } from "../dist/tagged-cards/index.js";
import { allTagsOf, tabooTagsOf } from "../dist/derived.js";
import { COMPOUND_PREFIX, compoundTags, resolveCompounds } from "../dist/index.js";
import { root } from "./lib.ts";

const outDir = join(root, "json", "export");

await mkdir(outDir, { recursive: true });

// 1. THE public artifact — base tags and rasterized compounds merged into one `tags` list.
const cards = allTaggedCards.map((c) => ({
  code: c.code,
  name: c.name,
  text: c.text,
  level: c.level,
  cardType: c.cardType,
  subtype: c.subtype,
  icons: c.icons,
  upgrades: c.upgrades,
  tags: [
    ...allTagsOf(c),
    ...resolveCompounds(allTagsOf(c)).map((type) => ({ type })),
  ],
  // Under the latest taboo list: its change note, text and whole tag list, when they differ.
  taboo: (() => {
    const tags = tabooTagsOf(c);
    if (!c.taboo || !tags || "same" in c.taboo) return undefined;
    return {
      change: c.taboo.change,
      text: c.taboo.text,
      upgrades: c.taboo.upgrades,
      tags: [...tags, ...resolveCompounds(tags).map((type) => ({ type }))],
    };
  })(),
}));
await writeFile(join(outDir, "cards.json"), JSON.stringify(cards, null, 2));

// 2. Compound definitions (reference / tooling; consumers don't need these to read memberships).
const compounds = compoundTags.map((c) => ({
  type: c.type,
  tags: c.tags,
  notWith: c.notWith,
  onlyWith: c.onlyWith,
}));
await writeFile(join(outDir, "compound-tags.json"), JSON.stringify(compounds, null, 2));

// 3. Sorted vocabulary of every distinct base tag type used on a card.
const vocab = new Set<string>();
for (const c of allTaggedCards) {
  for (const t of allTagsOf(c)) vocab.add(t.type);
}
await writeFile(
  join(outDir, "tags.json"),
  JSON.stringify(Array.from(vocab).sort(), null, 2),
);

const compoundEntries = cards.reduce(
  (n, c) => n + c.tags.filter((t) => t.type.startsWith(COMPOUND_PREFIX)).length,
  0,
);
console.log(
  `Exported ${cards.length} cards (${compoundEntries} rasterized compound entries), ` +
    `${compounds.length} compound definitions, ${vocab.size} distinct base tag types to ${outDir}`,
);
