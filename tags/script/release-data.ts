/**
 * What every card carries, worked out from the pack files: its tags, those read off its text, the
 * compounds they add up to, and the same under the latest taboo list. `release-json.ts` writes it for
 * the sites, `changes.ts` compares it with what was released.
 */
import { allTagsOf, tabooTagsOf } from "../src/derived.ts";
import { levelOfBoxes, resolveCompounds, type BaseTag, type TaggedCard } from "../src/index.ts";
import { allTaggedCards } from "../src/tagged-cards/index.ts";
import { loadPrintings } from "./printings.ts";

export interface UpgradeTags {
  option: number;
  name: string;
  boxes: number;
  level: number;
  tags: string[];
}
export interface Entry {
  tags: string[];
  upgrades: UpgradeTags[];
  /** The base tags with their parameters. */
  parameters: BaseTag[];
  /** The card under the latest taboo list, when the change changes its tags. */
  taboo?: Omit<Entry, "taboo">;
}

const idsOf = (tags: readonly BaseTag[]): string[] =>
  [...new Set([...tags.map((t) => t.type as string), ...resolveCompounds([...tags])])].sort();

/** The ids, upgrades and parameters of a card's tags. */
function boxOf(tags: BaseTag[], upgradesOf: TaggedCard["upgrades"]): Omit<Entry, "taboo"> {
  const printedTags = tags.filter((t) => !t.upgrade);
  const printed = new Set(idsOf(printedTags));
  const upgrades = (upgradesOf ?? []).map(({ option, name, boxes }) => ({
    option,
    name,
    boxes,
    level: levelOfBoxes(boxes),
    tags: idsOf([...printedTags, ...tags.filter((t) => t.upgrade === name)]).filter((id) => !printed.has(id)),
  }));
  return { tags: idsOf(tags), upgrades: upgrades.filter((u) => u.tags.length), parameters: tags };
}

function entryOf(card: TaggedCard): Entry {
  const taboo = tabooTagsOf(card);
  const tabooUpgrades = card.taboo && !("same" in card.taboo) ? (card.taboo.upgrades ?? card.upgrades) : undefined;
  return { ...boxOf(allTagsOf(card), card.upgrades), taboo: taboo ? boxOf(taboo, tabooUpgrades) : undefined };
}

export const { codes, originalOf } = await loadPrintings();
const own = new Map(allTaggedCards.map((c) => [c.code, entryOf(c)]));
/** Original printing → the entry of the first tagged printing, the original itself if it is tagged. */
const byOriginal = new Map<string, Entry>();
for (const [code, entry] of own) {
  const original = originalOf(code);
  if (code === original || !byOriginal.has(original)) byOriginal.set(original, entry);
}
/** Every printing's entry, by code. */
export const entries = new Map<string, Entry>();
for (const code of new Set([...codes, ...own.keys()])) {
  const entry = own.get(code) ?? byOriginal.get(originalOf(code));
  if (entry) entries.set(code, entry);
}
