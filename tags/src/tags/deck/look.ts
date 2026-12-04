import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeDeckLook {
  DeckLookYou = "deck-look-you",
  DeckLookEncounter = "deck-look-encounter",
  DeckLookInvestigator = "deck-look-investigator",
  DeckLookBottom = "deck-look-place-bottom",
  DeckLookTake = "deck-look-take",
  DeckRevealEncounter = "deck-reveal-encounter",
}

interface TagDeckLookBase extends TagBase {
  /** Number of cards looked at ("dynamic" for a variable amount). */
  value: DynamicValue;
  /** Whether the looked-at cards may be reordered (vs. only looked at). */
  reorder: boolean;
}

/**
 * Look at the top N cards of a player deck and optionally reorder them, WITHOUT
 * pulling a specific card out. DeckSearch implies extracting a target; this is
 * the non-search "look at" effect (e.g. Gloria Goldberg cares about these).
 */
export interface TagDeckLookYou extends TagDeckLookBase {
  type: TagTypeDeckLook.DeckLookYou;
}

/** LOOK AT cards of the encounter deck, in those words (Gloria Goldberg works on these). Revealing them is deck-reveal-encounter. */
export interface TagDeckLookEncounter extends TagDeckLookBase {
  type: TagTypeDeckLook.DeckLookEncounter;
}

/** Look at / reorder the top N cards of ANOTHER investigator's deck (multiplayer deck smoothing). */
export interface TagDeckLookInvestigator extends TagDeckLookBase {
  type: TagTypeDeckLook.DeckLookInvestigator;
}

/** Move a looked-at card to the BOTTOM of the deck — draw-smoothing distinct from reorder-on-top. Accompanies a deck-look-* tag. */
export interface TagDeckLookBottom extends TagBase {
  type: TagTypeDeckLook.DeckLookBottom;
}

/**
 * Take looked-at cards into a hand (Scroll of Secrets, Friends in Low Places) — finding a card the way a
 * search does, though the text does not search. Accompanies a deck-look-* tag.
 */
export interface TagDeckLookTake extends TagBase {
  type: TagTypeDeckLook.DeckLookTake;
}

/** REVEAL cards of the encounter deck, seen by everyone, and deal with them (Antediluvian Hymn, Nature of the Beast). */
export interface TagDeckRevealEncounter extends TagBase {
  type: TagTypeDeckLook.DeckRevealEncounter;
  /** Number of cards revealed ("dynamic" for a variable amount). */
  value: DynamicValue;
}
