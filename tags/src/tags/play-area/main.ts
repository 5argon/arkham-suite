import { TagBase } from "../../base.js";

export enum TagTypePlayArea {
  PlayAreaToHand = "play-area-to-hand",
  PlayAreaToDeck = "play-area-to-deck",
  PlayAreaPlayFromHand = "play-area-play-from-hand",
  PlayAreaIntoPlayFromHand = "play-area-into-play-from-hand",
  PlayAreaIntoPlayFromDeck = "play-area-into-play-from-deck",
  PlayAreaIntoPlayFromDiscard = "play-area-into-play-from-discard",
  PlayAreaPlayFromOtherZone = "play-area-play-from-other-zone",
  PlayAreaFromInvestigator = "play-area-from-investigator",
  PlayAreaPlayIgnoringCost = "play-area-play-ignoring-cost",
}

interface TagPlayAreaBase extends TagBase {}

/**
 * What a play may be, in the card's words: each detail narrows it, none leaves any card. Give one tag per
 * trait named ("a [[Spell]] or [[Ritual]] asset" is two).
 */
interface TagPlayAreaPlayBase extends TagPlayAreaBase {
  /** A trait the played card has ("an [[Item]] asset"). */
  trait?: string;
  /** A class the played card is ("[seeker] assets", Unearth the Ancients). */
  cls?: string;
  /** The type of the played card, when named ("an event", Farsight; "assets", Ever Vigilant). */
  cardType?: "asset" | "event" | "skill";
  /** The level the played card is ("a level 0 non-weakness asset", Oneiric Insight). */
  level?: number;
  /** A keyword the played card has ("a card with dreaming X", Sigil of Thalarion). */
  keyword?: string;
  /** It plays only itself or a copy of it (Short Rest, Winds of Power, the Tarot cards' "Put it into
   *  play"): no other card. */
  self?: true;
  /** Only the cards it names or records (Hope, Zeal and Augur; Eldritch Brand's branded spell). */
  named?: true;
  /**
   * The card is played later, not while this card resolves: an ability of an event once attached (Custom
   * Grip), or cards set aside to be played until the next phase (Black Market). An asset entering play
   * this way is not entering "while playing an event" (Old Shotgun's 2 ammo).
   */
  later?: true;
}

export interface TagPlayAreaToHand extends TagPlayAreaBase {
  type: TagTypePlayArea.PlayAreaToHand;
  /** The card itself goes back: "Return Magnifying Glass to your hand", "Shuffle it into your deck
   *  instead of discarding it" (Improvised Shield). Without it, another card does (Calling in Favors). */
  self?: true;
}

export interface TagPlayAreaToDeck extends TagPlayAreaBase {
  type: TagTypePlayArea.PlayAreaToDeck;
  /** The card itself goes back: "Shuffle it into your deck instead of discarding it" (Improvised
   *  Shield, Profane Idol). Without it, another card does (Mirror Form, Ritual Dagger). */
  self?: true;
}

/**
 * "Play a card from your hand" as part of this effect, paying its cost or less (Ever Vigilant, Primed for
 * Action, Prestidigitation), "Play it" (Winds of Power, of itself). Putting it into play instead, without
 * playing it, is play-area-into-play-from-hand.
 */
export interface TagPlayAreaPlayFromHand extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaPlayFromHand;
}

/** Put a card directly INTO play from hand, bypassing the normal play action/cost. */
export interface TagPlayAreaIntoPlayFromHand extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaIntoPlayFromHand;
}

/** Tutor a card directly into play from your deck. */
export interface TagPlayAreaIntoPlayFromDeck extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaIntoPlayFromDeck;
}

/** Put a card (or a copy) directly into play from a discard pile. */
export interface TagPlayAreaIntoPlayFromDiscard extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaIntoPlayFromDiscard;
}

/**
 * Play a card (paying its cost) from a zone other than your own hand, or let
 * another investigator play it. Distinct from the into-play "cheat" members
 * (which bypass the play action) and from recursion (return-to-hand-first).
 */
export interface TagPlayAreaPlayFromOtherZone extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaPlayFromOtherZone;
  zone: "discard" | "top-deck" | "deck" | "other-hand" | "attached" | "set-aside";
  /** It can only be played from that zone, "can only be played from your discard pile" (A Glimmer of
   *  Hope, Improvised Shield): never from your hand. */
  only?: true;
}

/**
 * Put into play / use a card belonging to ANOTHER investigator — found in their deck
 * (Flare searches any investigator's deck for an Ally) or discard (A Chance Encounter plays
 * an Ally from any player's discard). The cross-deck "borrow a teammate's card" signal;
 * distinct from `deck-search-investigator` (which is helping a teammate dig their OWN deck).
 */
export interface TagPlayAreaFromInvestigator extends TagPlayAreaBase {
  type: TagTypePlayArea.PlayAreaFromInvestigator;
}

/**
 * Play a card WITHOUT paying its resource cost ("its resource cost is considered
 * paid" — Shining Trapezohedron). An Economy-compound member: mechanically distinct
 * from cost-discount (which reduces the price), this waives it. Ability-activation
 * cost waivers are action-activate-ignoring-cost instead.
 */
export interface TagPlayAreaPlayIgnoringCost extends TagPlayAreaPlayBase {
  type: TagTypePlayArea.PlayAreaPlayIgnoringCost;
  // `self` (Tristan Botley, Easy Mark, Tony's .38 Long Colt): no other card gets cheaper, so it is not
  // Economy, as cost-discount-self is not.
}
