import * as pako from 'pako';
import type { AhdbDeck } from '../../type/data/deck.js';

/** Gzipped, then in base64. */
export function compressDeck(ahdbDeck: AhdbDeck): string {
  const json = JSON.stringify(ahdbDeck);
  const compressed = pako.gzip(json);
  const base64 = btoa(String.fromCharCode(...compressed));
  return base64;
}

/** Fills in the fields the deck was compressed without. */
export function decompressDeck(compressed: string): AhdbDeck {
  try {
    const binaryString = atob(compressed);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const decompressed = pako.ungzip(bytes, { toText: true });
    const deck = JSON.parse(decompressed) as Partial<AhdbDeck>;

    return {
      id: deck.id ?? 0,
      name: deck.name ?? '',
      date_creation: deck.date_creation ?? new Date().toISOString(),
      date_update: deck.date_update ?? new Date().toISOString(),
      description_md: deck.description_md ?? '',
      user_id: deck.user_id ?? null,
      investigator_code: deck.investigator_code ?? '',
      investigator_name: deck.investigator_name ?? '',
      slots: deck.slots ?? null,
      sideSlots: deck.sideSlots ?? null,
      ignoreDeckLimitSlots: deck.ignoreDeckLimitSlots ?? null,
      version: deck.version ?? '0.1',
      xp: deck.xp ?? null,
      xp_spent: deck.xp_spent ?? null,
      xp_adjustment: deck.xp_adjustment ?? null,
      exile_string: deck.exile_string ?? null,
      taboo_id: deck.taboo_id ?? 0,
      meta: deck.meta ?? '{}',
      tags: deck.tags ?? '',
      previous_deck: deck.previous_deck ?? null,
      next_deck: deck.next_deck ?? null,
      problem: deck.problem ?? null,
    };
  } catch (error) {
    throw new Error(
      `Failed to decompress deck: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
