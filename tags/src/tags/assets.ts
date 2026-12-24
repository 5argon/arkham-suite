import { defineParameters, defineCategory } from "../define.ts";

const playAreaPlay = defineParameters({
  /** A trait the played card has ("an [[Item]] asset"). */
  "trait?": "text",
  /** A class the played card is ("[seeker] assets", Unearth the Ancients). */
  "cls?": "text",
  /** The type of the played card, when named ("an event", Farsight; "assets", Ever Vigilant). */
  "cardType?": ["asset", "event", "skill"],
  /** The level the played card is ("a level 0 non-weakness asset", Oneiric Insight). */
  "level?": "number",
  /** A keyword the played card has ("a card with dreaming X", Sigil of Thalarion). */
  "keyword?": "text",
  /**
   * It plays only itself or a copy of it (Short Rest, Winds of Power, the Tarot cards' "Put it into play"):
   * no other card.
   */
  "self?": "yes",
  /** Only the cards it names or records (Hope, Zeal and Augur; Eldritch Brand's branded spell). */
  "named?": "yes",
  /**
   * The card is played later, not while this card resolves: an ability of an event once attached (Custom
   * Grip), or cards set aside to be played until the next phase (Black Market). An asset entering play this
   * way is not entering "while playing an event" (Old Shotgun's 2 ammo).
   */
  "later?": "yes",
});

const slotAdditional = defineParameters({
  /** Only for cards of this trait (Daisy's Tote Bag, "only for Tome assets"). */
  "restrictedToTrait?": "text",
});

const usesX = defineParameters({
  value: "amount",
  /** True when the printed amount is per investigator ("Uses (1 [per_investigator] locks)"). */
  "perInvestigator?": "boolean",
});

const usesSupport = defineParameters({
  /**
   * How this card fuels OTHER assets' uses: "place" new tokens on them (Extra Ammunition), "move" tokens
   * onto them from elsewhere (Eldritch Sophist), or "pool" — the tokens stay on THIS card and may be spent
   * as if they were on your other assets (Typewriter, Cleaning Kit, Lost Arcana).
   */
  supportType: ["place", "move", "pool"],
  /**
   * One of a choice, beside another that needs no asset: "Gain 4 resources or place 4 supply tokens among
   * assets…" (Emergency Cache).
   */
  "choice?": "yes",
  /** Only on a trigger (Luke Robinson's elder sign), not whenever it is played or used (Extra Ammunition). */
  "conditional?": "boolean",
  /**
   * It REPLENISHES the uses, or places them "until it has ... equal to its uses (X) value" (Swift Reload):
   * by the rules never above the asset's uses value, so nothing on an asset whose value is 0 (Old Shotgun,
   * outside an event).
   */
  "replenish?": "yes",
  /** "Double the number of" tokens on the asset (Contraband): nothing on an asset with none. */
  "double?": "yes",
});

export const assets = defineCategory({
  "play-area": {
    "play-area-to-hand": {
      /**
       * The card itself goes back: "Return Magnifying Glass to your hand", "Shuffle it into your deck
       * instead of discarding it" (Improvised Shield). Without it, another card does (Calling in Favors).
       */
      "self?": "yes",
    },
    "play-area-to-deck": {
      /**
       * The card itself goes back: "Shuffle it into your deck instead of discarding it" (Improvised Shield,
       * Profane Idol). Without it, another card does (Mirror Form, Ritual Dagger).
       */
      "self?": "yes",
    },
    "play-area-play-from-hand": playAreaPlay,
    "play-area-play-from-deck": {
      ...playAreaPlay,
      /** The top card of your deck, not one searched out of it (Norman Withers, Joe Diamond). */
      "top?": "yes",
    },
    "play-area-play-from-discard": {
      ...playAreaPlay,
      /**
       * It can only be played from your discard pile, "can only be played from your discard pile" (A
       * Glimmer of Hope, Improvised Shield): never from your hand.
       */
      "only?": "yes",
    },
    "play-area-into-play-from-hand": playAreaPlay,
    "play-area-into-play-from-deck": playAreaPlay,
    "play-area-into-play-from-discard": playAreaPlay,
    "play-area-play-from-other-zone": {
      ...playAreaPlay,
      zone: ["other-hand", "attached", "set-aside"],
    },
    "play-area-play-from-investigator": {},
    "play-area-play-ignoring-cost": playAreaPlay,
  },
  attach: {
    "attach-asset": {},
    "attach-enemy": {},
    "attach-investigator": {},
    "attach-location": {
      /**
       * It may attach to a connecting location too, "to your location or to a connecting location" (Lure
       * (2)).
       */
      "connecting?": "yes",
    },
  },
  ready: {
    "ready-self": {},
    "ready-asset": {
      /** Only assets of this trait may be readied (Inspiring Presence, Bonnie Walsh: "Ally"). */
      "restrictedToTrait?": "text",
    },
  },
  control: {
    "control-transfer-asset": {},
  },
  slot: {
    "slot-additional-accessory": slotAdditional,
    "slot-additional-ally": slotAdditional,
    "slot-additional-arcane": slotAdditional,
    "slot-additional-hand": slotAdditional,
    "slot-additional-tarot": slotAdditional,
    "slot-ignore": {
      /** Such as "hand". */
      "slot?": "text",
      /** Such as "Tome". */
      "restrictedToTrait?": "text",
    },
    "slot-share": { "copies?": "number" },
  },
  uses: {
    "uses-replenish": { "usesType?": "text", "conditional?": "boolean" },
    "uses-self-place": {
      /** The kind of use: "ammo", "charge", "supply", "resource" (Mortar and Pestle), "evidence" (Oculus Mortuum). */
      "usesType?": "text",
      /** On a trigger ("on a failed attack, place 1 ammo", "after you discover clues"), not by an action. */
      "conditional?": "boolean",
    },
    "uses-x-ammo": usesX,
    "uses-x-charge": usesX,
    "uses-x-supply": usesX,
    "uses-x-secret": usesX,
    "uses-x-evidence": usesX,
    "uses-x-offering": usesX,
    "uses-x-resource": usesX,
    "uses-x-inspiration": usesX,
    "uses-x-try": usesX,
    "uses-x-key": usesX,
    "uses-x-lock": usesX,
    "uses-x-leyline": usesX,
    "uses-x-durability": usesX,
    "uses-x-renown": usesX,
    "uses-x-rumor": usesX,
    "uses-x-aether": usesX,
    "uses-x-shell": usesX,
    "uses-x-arrow": usesX,
    "uses-x-time": usesX,
    "uses-x-lead": usesX,
    "uses-support-ammo": usesSupport,
    "uses-support-charge": usesSupport,
    "uses-support-supply": usesSupport,
    "uses-support-secret": usesSupport,
    "uses-support-evidence": usesSupport,
  },
  marker: {
    /**
     * Puts something on a location, enemy or investigator for later effects there, its uses (Archive of
     * Conduits' leylines) or resources placed under a name (Darrell's Kodak's evidence).
     */
    marker: {},
  },
  token: {
    /**
     * Tokens it builds up on itself to spend later, without a Uses keyword: resources placed on it "as
     * evidence" (Michael Leigh), "as an offering" (The Hungering Blade). A printed "Uses (0 charges)" built
     * up is uses-self-place.
     */
    "token-accumulate": {
      /**
       * What the tokens are placed as. other is any name not listed, its own kind of token: Relentless's
       * damage, Borrowed Time's clicks, Embezzled Treasure's resources, Archaic Glyphs' secrets.
       */
      tokenName: ["evidence", "offering", "charge", "other"],
    },
  },
  discard: {
    "discard-from-play-self": {},
    "discard-from-play-self-no-uses": {},
    "discard-treachery-in-play": {
      /**
       * One side of a choice whose other side needs no treachery, "Either discard … or heal" (Dreams of
       * Peace).
       */
      "choice?": "yes",
    },
  },
});
