/**
 * Compile the tags into the JSON that consumers ship, the way they ship the card database: plain data,
 * no code of this package needed. Writes to `json/release/` (committed):
 *
 *   - card-tags.json   { cards, upgrades, taboo }
 *                      cards: card code → its tag ids: the tags written by hand, those read off the text
 *                      (`ability-*`, `keyword-*`) and the compounds they add up to (`c-*`). Every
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
 *   - card-tag-details.json
 *                      card code → its tags with their details ({ type, value, action, upgrade, … }): the
 *                      written and the read-off ones, no compounds. For a consumer that wants how much a
 *                      card heals, not only that it heals. One card per line.
 *   - card-tag-taboo-details.json
 *                      the same for the cards of `taboo`, under the latest taboo list.
 *   - tags.json        what the ids mean: { topics, groups, tags, compounds }. Each has its short
 *                      description from `text/en`, a topic its name too, a group its topic, a tag its
 *                      group, and a compound its topic and members. Topics are in the order to learn them.
 *
 * Then copies card-tags.json and card-tag-details.json into arkham.life's data. What a consumer asks
 * about often is a compound; a detail (how much, which skill) is in card-tag-details.json.
 *
 *   node ./script/release-json.ts [--check]
 *
 *   --check   write nothing, fail when a file differs from what would be written
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { compoundTags, placeOfTag, plainText, tagTopics, tagTypes } from "../src/index.ts";
import { loadTexts, root, topicIds } from "./lib.ts";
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

const cardTagDetails = `{\n${lines(byCode.map(([code, { details }]) => [code, details]))}\n}\n`;
const cardTagTabooDetails = `{\n${lines(tabooed.map(([code, { details }]) => [code, details]))}\n}\n`;

const words = await loadTexts();
const used = new Set([...entries.values()].flatMap(({ tags, taboo }) => [...tags, ...(taboo?.tags ?? [])]));
const sorted = <T>(list: Iterable<[string, T]>) => Object.fromEntries([...list].sort(([a], [b]) => (a < b ? -1 : 1)));
const vocabulary =
  JSON.stringify(
    {
      topics: Object.fromEntries(topicIds.map((id) => [id, { name: words.topics[id].name, description: plainText(words.topics[id].short) }])),
      groups: sorted(topicIds.flatMap((topic) => Object.keys(tagTopics[topic]).map((id): [string, object] => [id, { topic, description: plainText(words.group(id).short) }]))),
      tags: sorted(tagTypes.filter((id) => used.has(id)).map((id) => [id, { group: placeOfTag(id).group, description: plainText(words.tag(id).short) }])),
      compounds: sorted(
        compoundTags.map((c) => [
          c.type as string,
          {
            topic: c.topic,
            description: plainText(words.tag(c.type).short),
            members: c.tags.map((m) => (typeof m === "string" ? { tag: m } : { tag: m.type, where: m.where, unless: m.unless })),
          },
        ]),
      ),
    },
    null,
    1,
  ) + "\n";

const files: [string, string][] = [
  [join(releaseDir, "card-tags.json"), cardTags],
  [join(releaseDir, "card-tag-details.json"), cardTagDetails],
  [join(releaseDir, "card-tag-taboo-details.json"), cardTagTabooDetails],
  [join(releaseDir, "tags.json"), vocabulary],
  ...(existsSync(LIFE_DATA)
    ? ([
        [join(LIFE_DATA, "card-tags.json"), cardTags],
        [join(LIFE_DATA, "card-tag-details.json"), cardTagDetails],
        [join(LIFE_DATA, "card-tag-taboo-details.json"), cardTagTabooDetails],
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
