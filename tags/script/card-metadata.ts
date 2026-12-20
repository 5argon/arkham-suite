/**
 * What the card database says of a card beside its text: level, type, whether it is a weakness, and the
 * upgrades of a customizable one. The scripts write it into the pack files, so nobody types it.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cardDataDir } from "./paths.ts";

import type { CardUpgrade } from "../src/index.ts";

export type WeaknessSubtype = "weakness" | "basicweakness";

export interface CardMetadata {
  level?: number;
  cardType?: string;
  /** Set on weakness cards (signature, bonded and basic) — they are never tagged. */
  subtype?: WeaknessSubtype;
  /** A customizable card's upgrade sheet. */
  upgrades?: CardUpgrade[];
}

const weaknessSubtype = (v: unknown): WeaknessSubtype | undefined =>
  v === "weakness" || v === "basicweakness" ? v : undefined;

const CARDS_JSON = join(cardDataDir, "cards.json");

/** The upgrades printed on a sheet: "□□□ <b>Nemesis.</b> If this is a skill test…". */
function parseUpgrades(text: string, options: { xp?: number }[]): CardUpgrade[] {
  const lines = [...text.matchAll(/^(□+) <b>(.+?)\.<\/b> (.*)$/gm)];
  const upgrades: CardUpgrade[] = [];
  // Every option that costs boxes is a line of the sheet, in the same order.
  for (const [option, { xp }] of options.entries()) {
    if (!xp) continue;
    const line = lines.shift();
    if (!line || line[1].length !== xp) throw new Error(`upgrade sheet and options differ: ${text}`);
    upgrades.push({ name: line[2], option, boxes: xp, text: line[3] });
  }
  return upgrades;
}

/** Every card of the database, by code. */
export async function loadCardMetadata(): Promise<Map<string, CardMetadata>> {
  const cards = JSON.parse(await readFile(CARDS_JSON, "utf8")) as Record<string, unknown>[];
  return new Map(
    cards.map((c) => [
      c.code as string,
      {
        level: typeof c.xp === "number" ? c.xp : undefined,
        cardType: c.type_code as string | undefined,
        subtype: weaknessSubtype(c.subtype_code),
        ...(typeof c.customization_text === "string"
          ? { upgrades: parseUpgrades(c.customization_text, c.customization_options as { xp?: number }[]) }
          : {}),
      },
    ]),
  );
}

/** The metadata fields as `.ts` object lines (4-space indent), for the .ts emitters. */
export function metadataLines(meta: CardMetadata | undefined): string[] {
  if (!meta) return [];
  const lines: string[] = [];
  if (typeof meta.level === "number") lines.push(`    level: ${meta.level},`);
  if (meta.cardType) lines.push(`    cardType: ${JSON.stringify(meta.cardType)},`);
  if (meta.subtype) lines.push(`    subtype: ${JSON.stringify(meta.subtype)},`);
  if (meta.upgrades)
    lines.push(
      "    upgrades: [",
      ...meta.upgrades.map(
        (u) => `      { name: ${JSON.stringify(u.name)}, option: ${u.option}, boxes: ${u.boxes}, text: ${JSON.stringify(u.text)} },`,
      ),
      "    ],",
    );
  return lines;
}
