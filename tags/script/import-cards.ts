/**
 * Bring in player cards that have no tags yet, ready for the tag-cards skill.
 *
 *   node ./script/import-cards.ts                       list the untagged cards, by pack code
 *   node ./script/import-cards.ts <pack> <code…>        write json/input/<pack>.json from the untagged cards
 *                                                       of these pack codes ("potd"), or of these card codes
 *
 * Reads the site's card database (`starter/src/lib/data/cards.json`, previews included) and its card text
 * (`starter/src/lib/server/data/card-text.json`), so refresh those first (see cards-json). A reprint of a
 * tagged card counts as tagged. Then scaffold the pack: `yarn scaffold-untagged <pack>`. Reads the BUILT
 * package, so run `yarn build` first.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { loadCorpus, root } from "./lib.ts";
import { loadPrintings } from "./printings.ts";

interface DatabaseCard {
  code: string;
  name: string;
  type_code: string;
  pack_code: string;
  encounter_code?: string;
  subtype_code?: string;
  duplicate_of?: string;
  hidden?: boolean;
  text?: string;
  traits?: string;
  xp?: number;
  health?: number;
  sanity?: number;
  [skill: `skill_${string}`]: number | undefined;
}

const PLAYER_TYPES = new Set(["investigator", "asset", "event", "skill"]);
const ICONS = ["willpower", "intellect", "combat", "agility", "wild"] as const;

const data = join(root, "..", "starter", "src", "lib");
const cards = JSON.parse(await readFile(join(data, "data", "cards.json"), "utf8")) as DatabaseCard[];
const texts = JSON.parse(await readFile(join(data, "server", "data", "card-text.json"), "utf8")) as Record<
  string,
  { text?: string }
>;
const { originalOf } = await loadPrintings();
const corpus = await loadCorpus();
const tagged = new Set(corpus.flatMap((c) => [c.code, originalOf(c.code)]));

/** A player card: of a deck, or a reward that becomes one. */
const isPlayerCard = (c: DatabaseCard): boolean =>
  PLAYER_TYPES.has(c.type_code) && !c.hidden && (!c.encounter_code || (c.text?.includes("Reward.") ?? false));

const untagged = cards.filter(
  (c) => isPlayerCard(c) && !c.duplicate_of && !tagged.has(c.code) && !c.subtype_code,
);

const [pack, ...wanted] = process.argv.slice(2);
if (!pack) {
  const byPack = Map.groupBy(untagged, (c) => c.pack_code);
  for (const [code, list] of byPack) console.log(`${code}: ${list.map((c) => `${c.name} (${c.code})`).join(", ")}`);
  console.log(untagged.length ? `${untagged.length} untagged player cards` : "Every player card is tagged");
} else {
  const picked = untagged.filter((c) => wanted.includes(c.pack_code) || wanted.includes(c.code));
  if (!picked.length) {
    console.error(`No untagged card among ${wanted.join(", ") || "nothing named"}`);
    process.exit(1);
  }
  const input = picked.map((c) => {
    const text = texts[c.code]?.text ?? "";
    if (!text) console.warn(`${c.name} (${c.code}) has no text`);
    return {
      code: c.code,
      name: c.name,
      text,
      type: c.type_code,
      traits: c.traits ?? "",
      ...(c.xp === undefined ? {} : { xp: c.xp }),
      ...(c.health ? { health: c.health } : {}),
      ...(c.sanity ? { sanity: c.sanity } : {}),
      icons: ICONS.flatMap((icon) => Array<string>(c[`skill_${icon}`] ?? 0).fill(icon)),
    };
  });
  const path = join(root, "json", "input", `${pack}.json`);
  await writeFile(path, JSON.stringify(input, null, 1) + "\n");
  console.log(`Wrote ${input.length} cards to json/input/${pack}.json. Next: yarn scaffold-untagged ${pack}`);
}
