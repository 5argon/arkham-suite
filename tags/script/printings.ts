/**
 * The printings of every card, from the site's card database. The pack files tag each card once or a few
 * times under whichever printing was tagged; a consumer asks by any printing.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { root } from "./lib.ts";

interface DatabaseCard {
  code: string;
  duplicate_of?: string;
}

const CARDS_JSON = join(root, "..", "starter", "src", "lib", "data", "cards.json");

export interface Printings {
  /** Every card code of the database. */
  codes: string[];
  /** The original printing of a card, itself when it is no reprint. */
  originalOf: (code: string) => string;
}

export async function loadPrintings(): Promise<Printings> {
  const cards = JSON.parse(await readFile(CARDS_JSON, "utf8")) as DatabaseCard[];
  const duplicateOf = new Map(cards.map((c) => [c.code, c.duplicate_of]));
  const originalOf = (code: string): string => {
    let original = code;
    for (let next = duplicateOf.get(original); next; next = duplicateOf.get(original)) original = next;
    return original;
  };
  return { codes: cards.map((c) => c.code), originalOf };
}
