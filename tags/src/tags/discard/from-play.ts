import { TagBase } from "../../base.js";

export enum TagTypeDiscardFromPlay {
  DiscardFromPlaySelf = "discard-from-play-self",
  DiscardFromPlaySelfNoUses = "discard-from-play-self-no-uses",
  DiscardTreacheryInPlay = "discard-treachery-in-play",
}

interface TagDiscardFromPlayBase extends TagBase {}

export interface TagDiscardFromPlaySelf extends TagDiscardFromPlayBase {
  type: TagTypeDiscardFromPlay.DiscardFromPlaySelf;
}

export interface TagDiscardFromPlaySelfNoUses extends TagDiscardFromPlayBase {
  type: TagTypeDiscardFromPlay.DiscardFromPlaySelfNoUses;
}

/**
 * Discard a treachery that is ALREADY in play (ongoing/attached), named as one or by a treachery trait
 * (Alter Fate, Logical Reasoning's Terror card), or a chosen encounter card (Otherworld Codex). Removal,
 * NOT a cancel. "Discard all cards in your threat area" (Cheat Death) names no treachery: not this.
 */
export interface TagDiscardTreacheryInPlay extends TagDiscardFromPlayBase {
  type: TagTypeDiscardFromPlay.DiscardTreacheryInPlay;
  /** One side of a choice whose other side needs no treachery, "Either discard … or heal" (Dreams of
   *  Peace). */
  choice?: true;
}
