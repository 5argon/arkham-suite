/**
 * Bring in player cards that have no tags yet, ready for the tag-cards skill.
 *
 *   node ./script/import-cards.ts                       list the cards without tags, by pack code
 *   node ./script/import-cards.ts <pack> <code…>        add those of these pack codes ("potd"), or of these
 *                                                       card codes, to src/tagged-cards/<pack>.ts
 *
 * A pack that exists keeps its cards and their tags. A new one is registered in
 * src/tagged-cards/index.ts. A reprint of a tagged card counts as tagged.
 *
 * Reads the site's card database (`starter/src/lib/data/cards.json`, previews included) and its card text
 * (`starter/src/lib/server/data/card-text.json`), so refresh those first (see cards-json).
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { deriveTags } from "../src/derived.ts";
import type { TaggedCard } from "../src/index.ts";
import { loadCardMetadata } from "./card-metadata.ts";
import { loadCardText, loadCorpus } from "./lib.ts";
import { loadPack, registerPack, savePack } from "./packs.ts";
import { cardDataDir } from "./paths.ts";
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
}

const PLAYER_TYPES = new Set(["investigator", "asset", "event", "skill"]);

const cards = JSON.parse(await readFile(join(cardDataDir, "cards.json"), "utf8")) as DatabaseCard[];
const { originalOf } = await loadPrintings();
const tagged = new Set((await loadCorpus()).flatMap((c) => [c.code, originalOf(c.code)]));

/** A player card: of a deck, or a reward that becomes one. */
const isPlayerCard = (c: DatabaseCard): boolean =>
  PLAYER_TYPES.has(c.type_code) && !c.hidden && (!c.encounter_code || (c.text?.includes("Reward.") ?? false));

const untagged = cards.filter((c) => isPlayerCard(c) && !c.duplicate_of && !tagged.has(c.code) && !c.subtype_code);

const [pack, ...wanted] = process.argv.slice(2);
if (!pack) {
  const byPack = Map.groupBy(untagged, (c) => c.pack_code);
  for (const [code, list] of byPack) console.log(`${code}: ${list.map((c) => `${c.name} (${c.code})`).join(", ")}`);
  console.log(untagged.length ? `${untagged.length} player cards without tags` : "Every player card is tagged");
  process.exit(0);
}
const picked = untagged.filter((c) => wanted.includes(c.pack_code) || wanted.includes(c.code));
if (!picked.length) {
  console.error(`No card without tags among ${wanted.join(", ") || "nothing named"}`);
  process.exit(1);
}

const kept = await loadPack(pack);
const texts = await loadCardText();
const metadata = await loadCardMetadata();
const added = picked.map((c) => {
  const card = { code: c.code, name: c.name, text: texts.get(c.code)?.text ?? "", ...metadata.get(c.code), tags: [] } as TaggedCard;
  // The tags the text decides, so only what it does is left to write.
  return { ...card, tags: deriveTags(card) };
});
for (const c of added) if (!c.text) console.warn(`${c.name} (${c.code}) has no text`);
await savePack(pack, [...kept, ...added]);
await registerPack(pack);
console.log(`Added ${added.length} cards to src/tagged-cards/${pack}.ts, with only the tags their text decides${kept.length ? `, beside the ${kept.length} it had` : ""}. Next: the tag-cards skill.`);
