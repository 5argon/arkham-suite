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

const usesStarting = defineParameters({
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
    "play-area-into-play-from-hand": playAreaPlay,
    "play-area-into-play-from-deck": playAreaPlay,
    "play-area-into-play-from-discard": playAreaPlay,
    "play-area-play-from-other-zone": {
      ...playAreaPlay,
      zone: ["discard", "top-deck", "deck", "other-hand", "attached", "set-aside"],
      /**
       * It can only be played from that zone, "can only be played from your discard pile" (A Glimmer of
       * Hope, Improvised Shield): never from your hand.
       */
      "only?": "yes",
    },
    "play-area-from-investigator": {},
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
    "control-your-card": {},
    "control-transfer-asset": {},
  },
  slot: {
    "slot-additional-accessory": slotAdditional,
    "slot-additional-ally": slotAdditional,
    "slot-additional-arcane": slotAdditional,
    "slot-additional-hand": slotAdditional,
    "slot-additional-tarot": slotAdditional,
    "slot-convert": { from: "text", to: "text" },
    "slot-ignore": {
      /** Such as "hand". */
      "slot?": "text",
      /** Such as "Tome". */
      "restrictedToTrait?": "text",
    },
    "slot-share": { "copies?": "number" },
  },
  uses: {
    "uses-accumulate": { "tokenName?": ["evidence", "lead", "offering", "charge", "generic"] },
    "uses-board-marker": {},
    "uses-replenish": { "usesType?": "text", "conditional?": "boolean" },
    "uses-self-place": {
      /** "ammo", "supply" or "charge". */
      "usesType?": "text",
      /** On a trigger ("on a failed attack, place 1 ammo"), not by an action. */
      "conditional?": "boolean",
    },
    "uses-starting-ammo": usesStarting,
    "uses-starting-charge": usesStarting,
    "uses-starting-supply": usesStarting,
    "uses-starting-secret": usesStarting,
    "uses-starting-evidence": usesStarting,
    "uses-starting-offering": usesStarting,
    "uses-starting-resource": usesStarting,
    "uses-starting-inspiration": usesStarting,
    "uses-starting-try": usesStarting,
    "uses-starting-key": usesStarting,
    "uses-starting-lock": usesStarting,
    "uses-starting-leyline": usesStarting,
    "uses-starting-durability": usesStarting,
    "uses-starting-renown": usesStarting,
    "uses-starting-rumor": usesStarting,
    "uses-starting-aether": usesStarting,
    "uses-starting-shell": usesStarting,
    "uses-starting-arrow": usesStarting,
    "uses-starting-time": usesStarting,
    "uses-starting-lead": usesStarting,
    "uses-support-ammo": usesSupport,
    "uses-support-charge": usesSupport,
    "uses-support-supply": usesSupport,
    "uses-support-secret": usesSupport,
    "uses-support-evidence": usesSupport,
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
