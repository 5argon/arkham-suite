/**
 * Compile the tags into the JSON that consumers ship, the way they ship the card database: plain data,
 * no code of this package needed. Writes to `json/release/` (committed):
 *
 *   - card-tags.json   { cards, upgrades, taboo }
 *                      cards: card code → its tag ids: the tags of its pack file and the compounds they
 *                      add up to (`c-*`). Every
 *                      printing has its own entry, an empty list when nothing is worth a tag (weaknesses
 *                      too); a card without an entry hasn't been tagged. A customizable card has what
 *                      any of its upgrades gives as well.
 *                      upgrades: code of a customizable card → the upgrades that give it an id its printed
 *                      text lacks: { option, name, boxes, level, tags }, where `option` is the index in
 *                      ArkhamDB's `customization_options` and `level` the one the boxes alone make the
 *                      card, which is what decides who may take it.
 *                      taboo: code → the card as the latest taboo list rewrites it, the whole box again:
 *                      { tags, upgrades } like a card's own. Only cards whose tags the change changes.
 *                      One card per line, so a diff reads well.
 *   - card-tag-parameters.json
 *                      card code → its tags with their parameters ({ type, value, action, upgrade, … }),
 *                      no compounds. For a consumer that wants how much a
 *                      card heals, not only that it heals. One card per line.
 *   - card-tag-taboo-parameters.json
 *                      the same for the cards of `taboo`, under the latest taboo list.
 *   - tags.json        what the ids mean: { categories, prefixes, innerPrefixes, tags, compounds }, and a tag's parameters with their values. Each
 *                      has its short description from `text/en`, a category its name too, a prefix its category, an inner
 *                      prefix its prefix and category, a tag its prefix and its inner prefix if it has one, and a compound
 *                      its category, members and conditions (`onlyWith`, `notWith`, which may name a compound: one in
 *                      the Internal category stands for a set of tags). Categories are in the order to learn them, and an inner prefix's tags are
 *                      the ones whose `innerPrefix` it is, so the directory of arkham-starter.com needs no other logic.
 *
 * Then copies card-tags.json and card-tag-parameters.json into arkham.life's data. What a consumer asks
 * about often is a compound; a parameter (how much, which skill) is in card-tag-parameters.json.
 *
 *   node ./script/release-json.ts [--check]
 *
 *   --check   write nothing, fail when a file differs from what would be written
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { compoundTags, innerPrefixes, innerPrefixOf, parameterText, placeOfBaseTag, plainText, tagCategories, baseTagTypes, type BaseTagType } from "../src/index.ts";
import { loadParameterTexts, loadTexts, root, categoryIds } from "./lib.ts";
import { entries, type Entry } from "./release-data.ts";

/** Where the sites keep their copies; one that isn't in this checkout is skipped. */
const LIFE_DATA = join(root, "..", "life", "src", "lib", "data");

const check = process.argv.includes("--check");
const releaseDir = join(root, "json", "release");

const byCode = [...entries].sort(([a], [b]) => (a < b ? -1 : 1));
const lines = (list: [string, unknown][]) =>
  list.map(([code, value]) => `${JSON.stringify(code)}:${JSON.stringify(value)}`).join(",\n");
const tabooed = byCode.flatMap(([code, { taboo }]) => (taboo ? [[code, taboo] as [string, Omit<Entry, "taboo">]] : []));
const cardTags =
  `{"cards":{\n${lines(byCode.map(([code, { tags }]) => [code, tags]))}\n},"upgrades":{\n` +
  `${lines(byCode.flatMap(([code, { upgrades }]) => (upgrades.length ? [[code, upgrades] as [string, unknown]] : [])))}\n},"taboo":{\n` +
  `${lines(tabooed.map(([code, { tags, upgrades }]) => [code, upgrades.length ? { tags, upgrades } : { tags }]))}\n}}\n`;

const cardTagParameters = `{\n${lines(byCode.map(([code, { parameters }]) => [code, parameters]))}\n}\n`;
const cardTagTabooParameters = `{\n${lines(tabooed.map(([code, { parameters }]) => [code, parameters]))}\n}\n`;

const words = await loadTexts();
const parameterTexts = await loadParameterTexts();
const used = new Set([...entries.values()].flatMap(({ tags, taboo }) => [...tags, ...(taboo?.tags ?? [])]));
const sorted = <T>(list: Iterable<[string, T]>) => Object.fromEntries([...list].sort(([a], [b]) => (a < b ? -1 : 1)));
const placeOfPrefix = (prefix: string) => categoryIds.find((category) => prefix in tagCategories[category])!;
/** What each parameter of a tag means there, and the values it has on cards. */
function parametersOf(id: BaseTagType): Record<string, { description: string; values: unknown[] }> | undefined {
  const names = Object.keys(placeOfBaseTag(id).parameters).map((key) => key.replace(/\?$/, ""));
  if (names.length === 0) return undefined;
  const tags = [...entries.values()].flatMap(({ parameters }) => parameters).filter((tag) => tag.type === id) as unknown as Record<string, unknown>[];
  const given = (name: string) => tags.filter((tag) => name in tag).flatMap((tag) => tag[name]);
  const valuesOf = (name: string) => [...new Map(given(name).map((value) => [JSON.stringify(value), value])).values()];
  const inOrder = (a: unknown, b: unknown) => String(a).localeCompare(String(b), "en", { numeric: true });
  return Object.fromEntries(
    names.map((name) => [name, { description: plainText(parameterText(parameterTexts, name, id) ?? ""), values: valuesOf(name).sort(inOrder) }]),
  );
}

const vocabulary =
  JSON.stringify(
    {
      categories: Object.fromEntries(categoryIds.map((id) => [id, { name: words.categories[id].name, description: plainText(words.categories[id].short) }])),
      prefixes: sorted(categoryIds.flatMap((category) => Object.keys(tagCategories[category]).map((id): [string, object] => [id, { category, description: plainText(words.prefix(id).short) }]))),
      innerPrefixes: Object.fromEntries(
        Object.entries(innerPrefixes).flatMap(([prefix, inner]) =>
          inner.map((id): [string, object] => [id, { prefix, category: placeOfPrefix(prefix), description: plainText(words.tag(`${id}-*`).short) }]),
        ),
      ),
      tags: sorted(
        baseTagTypes
          .filter((id) => used.has(id))
          .map((id) => [id, { prefix: placeOfBaseTag(id).prefix, innerPrefix: innerPrefixOf(id), description: plainText(words.tag(id).short), parameters: parametersOf(id) }]),
      ),
      compounds: sorted(
        compoundTags.map((c) => [
          c.type as string,
          {
            category: c.category,
            description: plainText(words.tag(c.type).short),
            members: c.tags.map((m) => (typeof m === "string" ? { tag: m } : { tag: m.type, where: m.where, unless: m.unless, onlyWith: m.onlyWith })),
            onlyWith: c.onlyWith,
            notWith: c.notWith,
          },
        ]),
      ),
    },
    null,
    1,
  ) + "\n";

const files: [string, string][] = [
  [join(releaseDir, "card-tags.json"), cardTags],
  [join(releaseDir, "card-tag-parameters.json"), cardTagParameters],
  [join(releaseDir, "card-tag-taboo-parameters.json"), cardTagTabooParameters],
  [join(releaseDir, "tags.json"), vocabulary],
  ...(existsSync(LIFE_DATA)
    ? ([
        [join(LIFE_DATA, "card-tags.json"), cardTags],
        [join(LIFE_DATA, "card-tag-parameters.json"), cardTagParameters],
        [join(LIFE_DATA, "card-tag-taboo-parameters.json"), cardTagTabooParameters],
      ] as [string, string][])
    : []),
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
