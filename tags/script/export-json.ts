/**
 * Write `json/export/cards.json`, every tagged card with its text and its tags, for the pages of the sites
 * that show tags. A card's compounds are in the same `tags` list, as `{ type: "c-…" }`. Read it with
 * `hydrate`. What a site ships to look cards up by tag is `json/release` (`release-json.ts`).
 *
 *   node ./script/export-json.ts
 */
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { allTagsOf, tabooTagsOf } from "../src/derived.ts";
import { resolveCompounds, type BaseTag } from "../src/index.ts";
import { allTaggedCards } from "../src/tagged-cards/index.ts";
import { root } from "./paths.ts";

const withCompounds = (tags: BaseTag[]) => [...tags, ...resolveCompounds(tags).map((type) => ({ type }))];

const cards = allTaggedCards.map((c) => {
  const { tags: _, taboo, ...card } = c;
  const tabooTags = tabooTagsOf(c);
  return {
    ...card,
    tags: withCompounds(allTagsOf(c)),
    // As the latest taboo list has it, when that changes its tags.
    ...(taboo && tabooTags && !("same" in taboo) ? { taboo: { ...taboo, tags: withCompounds(tabooTags) } } : {}),
  };
});
const outDir = join(root, "json", "export");
await mkdir(outDir, { recursive: true });
await writeFile(join(outDir, "cards.json"), JSON.stringify(cards, null, 2));
console.log(`Wrote json/export/cards.json (${cards.length} cards)`);
