/**
 * Compile the tags into the JSON that consumers ship, the way they ship the card database: plain data,
 * no code of this package needed. Reads the BUILT package, so run `yarn build` first; `yarn release`
 * does both. Writes to `json/release/` (committed):
 *
 *   - card-tags.json   card code → its tag ids: the tags written by hand, those read off the text
 *                      (`ability-*`, `keyword-*`) and the compounds they add up to (`c-*`). Every
 *                      printing has its own entry, an empty list when nothing is worth a tag (weaknesses
 *                      too); a card without an entry hasn't been tagged. One card per line, so a diff
 *                      reads well.
 *   - tags.json        what the ids mean: { groups, tags, compounds }, each with its English name and
 *                      description, a tag's group and a compound's members.
 *
 * Then copies card-tags.json into the sites of this repository that use it. Tag arguments (how much, which
 * skill) are only in `json/export/cards.json`; what a consumer asks about often is a compound.
 *
 *   node ./script/release-json.ts [--check]
 *
 *   --check   write nothing, fail when a file differs from what would be written
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { allTagsOf } from "../dist/derived.js";
import {
  compoundTagDescription,
  compoundTagName,
  compoundTags,
  groupOfTagType,
  memberType,
  resolveCompounds,
  tagDescription,
  tagGroupDescription,
  tagGroupIds,
  tagGroupName,
  tagName,
  type TagType,
} from "../dist/index.js";
import { tagTypeCategory } from "../dist/tag-category-map.js";
import { allTaggedCards } from "../dist/tagged-cards/index.js";
import { root } from "./lib.ts";
import { loadPrintings } from "./printings.ts";

/** Where the sites keep their copy; one that isn't in this checkout is skipped. */
const COPIES = [join(root, "..", "life", "src", "lib", "data", "card-tags.json")];

const check = process.argv.includes("--check");
const releaseDir = join(root, "json", "release");

const idsOf = (card: (typeof allTaggedCards)[number]): string[] => {
  const tags = allTagsOf(card);
  return [...new Set([...tags.map((t) => t.type as string), ...resolveCompounds(tags)])].sort();
};

const { codes, originalOf } = await loadPrintings();
const own = new Map(allTaggedCards.map((c) => [c.code, idsOf(c)]));
/** Original printing → the tags of the first tagged printing, the original itself if it is tagged. */
const byOriginal = new Map<string, string[]>();
for (const [code, ids] of own) {
  const original = originalOf(code);
  if (code === original || !byOriginal.has(original)) byOriginal.set(original, ids);
}
const entries = new Map<string, string[]>();
for (const code of new Set([...codes, ...own.keys()])) {
  const ids = own.get(code) ?? byOriginal.get(originalOf(code));
  if (ids) entries.set(code, ids);
}
const cardTags =
  "{\n" +
  [...entries]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([code, ids]) => `${JSON.stringify(code)}:${JSON.stringify(ids)}`)
    .join(",\n") +
  "\n}\n";

const used = new Set([...entries.values()].flat());
const sorted = <T>(list: Iterable<[string, T]>) => Object.fromEntries([...list].sort(([a], [b]) => (a < b ? -1 : 1)));
const vocabulary =
  JSON.stringify(
    {
      groups: sorted(tagGroupIds.map((id) => [id, { name: tagGroupName(id), description: tagGroupDescription(id) }])),
      tags: sorted(
        (Object.keys(tagTypeCategory) as TagType[])
          .filter((id) => used.has(id))
          .map((id) => [id, { name: tagName(id), group: groupOfTagType(id), description: tagDescription(id) }]),
      ),
      compounds: sorted(
        compoundTags.map((c) => [
          c.type as string,
          {
            name: compoundTagName(c.type),
            description: compoundTagDescription(c.type),
            members: c.tags.map((m) => (typeof m === "string" ? { tag: m } : { tag: memberType(m), where: m.where, unless: m.unless })),
          },
        ]),
      ),
    },
    null,
    1,
  ) + "\n";

const files: [string, string][] = [
  [join(releaseDir, "card-tags.json"), cardTags],
  [join(releaseDir, "tags.json"), vocabulary],
  ...COPIES.filter((path) => existsSync(dirname(path))).map((path): [string, string] => [path, cardTags]),
];
const stale: string[] = [];
for (const [path, content] of files) {
  const before = existsSync(path) ? await readFile(path, "utf8") : undefined;
  if (before === content) continue;
  stale.push(path);
  if (check) continue;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}
console.log(`${entries.size} cards, ${used.size} tags and compounds in use. ${stale.length ? `${check ? "Stale" : "Wrote"}: ${stale.map((p) => p.slice(join(root, "..").length + 1)).join(", ")}` : "Up to date."}`);
if (check && stale.length) process.exit(1);
