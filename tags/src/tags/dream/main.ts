import { TagBase } from "../../base.js";
import { DynamicValue } from "../../type.js";

export enum TagTypeDream {
  DreamRemove = "dream-remove",
  DreamMove = "dream-move",
  DreamPlace = "dream-place",
  DreamFlipAsset = "dream-flip-asset",
  DreamCondition = "dream-condition",
  DreamPlay = "dream-play",
}

interface TagDreamBase extends TagBase {}

/** Takes dreams OFF a dreaming card, so it wakes sooner (Knight's Longsword, Dream Mastery, Idol of Bokrug). */
export interface TagDreamRemove extends TagDreamBase {
  type: TagTypeDream.DreamRemove;
  value: DynamicValue;
}

/** MOVES dreams from one dreaming card to another (Grimoire of Ages, Lunar Charts). */
export interface TagDreamMove extends TagDreamBase {
  type: TagTypeDream.DreamMove;
  value: DynamicValue;
}

/** Places dreams ON a card that is already dreaming, as a cost or a downside (Enchanting Fife, Lunar Sight). */
export interface TagDreamPlace extends TagDreamBase {
  type: TagTypeDream.DreamPlace;
  value: DynamicValue;
}

/**
 * Flips a card IN PLAY facedown with dreams on it: an asset you control, as a cost or on a failed test
 * (Explorer's Sextant, Dream Quest), or the card itself instead of being defeated (Oathsworn, Luke Robinson).
 */
export interface TagDreamFlipAsset extends TagDreamBase {
  type: TagTypeDream.DreamFlipAsset;
  value: DynamicValue;
}

/** Counts the dreams on a dreaming card (Veil of Thalarion, Sigil of Thalarion). */
export interface TagDreamCondition extends TagDreamBase {
  type: TagTypeDream.DreamCondition;
}

/**
 * Helps PLAY dreaming cards: more of them at once (Staff of Atal), for no cost (Dalkura, Sigil of
 * Thalarion), with fewer dreams (Call of the Dreamlands), or gives a card dreaming (Oneiric Insight).
 */
export interface TagDreamPlay extends TagDreamBase {
  type: TagTypeDream.DreamPlay;
}
