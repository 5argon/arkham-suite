import { defineParameters, defineCategory } from "../define.ts";

const deckLook = defineParameters({ value: "amount", reorder: "boolean" });

const recursion = defineParameters({
  /** It brings back itself (Improvised Shield, Persistence), not another card of the type. */
  "self?": "yes",
});

export const cards = defineCategory({
  deck: {
    "deck-discard-card-choose": {},
    "deck-discard-card-random": {},
    "deck-discard-deck": {},
    "deck-discard-encounter": {},
    "deck-draw-you": { value: "amount" },
    "deck-draw-investigator": { value: "amount" },
    "deck-draw-fill-hand": { value: "amount" },
    "deck-draw-attached": { value: "amount" },
    "deck-draw-encounter": { value: "amount" },
    "deck-look-you": deckLook,
    "deck-look-investigator": deckLook,
    "deck-look-encounter": deckLook,
    "deck-look-place-bottom": {},
    "deck-look-to-hand": {},
    "deck-reveal-you": deckLook,
    "deck-reveal-investigator": deckLook,
    "deck-reveal-encounter": { value: "amount" },
    "deck-search-you": { range: "range" },
    "deck-search-investigator": {
      range: "range",
      /**
       * What it finds is yours, "put it into play under your control" (Flare): no help to the investigator
       * whose deck it is.
       */
      "yours?": "yes",
    },
    "deck-search-encounter": {
      range: "range",
      /** It searches the encounter discard pile too ("Where's the party?"). */
      "discardPile?": "yes",
      /**
       * What it searches for, in the card's words ("for an enemy", On the Hunt). Left out for any card
       * (Otherworld Codex).
       */
      "cardType?": ["enemy"],
    },
    "deck-search-discard": { range: "range" },
    "deck-search-reaction": {},
    "deck-shuffle-player": {},
    "deck-shuffle-into-player": {},
    "deck-shuffle-encounter": {},
    "deck-shuffle-into-encounter": {},
  },
  hand: {
    "hand-size-max-increase": { value: "amount" },
    "hand-size-max-decrease": { value: "amount" },
    "hand-opening-increase": { value: "amount" },
  },
  "discard-pile": {
    "discard-pile-to-hand": {},
    "discard-pile-to-deck": {
      /**
       * True when it goes to the BOTTOM of the deck (Copycat, Gift of Nodens) rather than being shuffled
       * in.
       */
      "bottom?": "yes",
    },
  },
  recursion: {
    "recursion-asset": recursion,
    "recursion-event": recursion,
    "recursion-skill": recursion,
    "recursion-play-from-discard": {},
    "recursion-self-to-hand": {},
    "recursion-replay": {},
  },
  investigator: {
    "investigator-restriction": {},
    "investigator-trait-restriction": {
      /** As printed, "[[Miskatonic]], [[Scholar]] deck only." is both. The investigator needs one of them. */
      traits: "texts",
    },
  },
  bonded: {
    "bonded-search": {},
  },
  dream: {
    "dream-place": { value: "amount" },
    "dream-move": { value: "amount" },
    "dream-remove": { value: "amount" },
    "dream-condition": {},
    "dream-flip-asset": { value: "amount" },
    "dream-play": {},
  },
  "remove-from-game": {
    "remove-from-game-self": {},
  },
});
