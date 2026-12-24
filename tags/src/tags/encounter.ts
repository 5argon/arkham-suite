import { defineCategory } from "../define.ts";

export const encounter = defineCategory({
  doom: {
    "doom-add": {
      /**
       * Where the doom goes, as an effect or as a cost alike: on this card itself ("self": Arcane Initiate,
       * Blood Pact), on another card you control ("own-card": Word of Woe), on an enemy, or on the agenda.
       */
      target: ["self", "own-card", "enemy", "agenda"],
    },
    "doom-remove": { from: ["own-card", "enemy", "agenda", "any-card"] },
    "doom-move": {},
    "doom-check": {},
    "doom-cannot-be-placed": { target: ["own-card", "agenda", "enemy"] },
    "doom-cancel": {
      /**
       * Cancels doom as it is placed, in the word cancel: on any scenario card, the agenda among them (Fortune
       * or Fate), or on an enemy (Tidal Memento). In the doom prefix so every doom card is found there.
       */
      target: ["scenario-card", "enemy"],
    },
    "doom-not-counted": {},
    "doom-prevent-advance": {},
  },
  encounter: {
    "encounter-offload": {},
    "encounter-blank-text": { target: ["enemy", "treachery"] },
  },
});
