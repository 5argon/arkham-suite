import { defineParameters, defineCategory } from "../define.ts";

const moveInvestigator = defineParameters({
  /** More than one move: "Move up to 3 times" (Scout Ahead) is 3, "Move X times" (Sled Dog) dynamic. Left out for one. */
  "times?": "amount",
  /**
   * The same ability does something else too: Duke investigates after the move, Physical Fitness heals after
   * it. Not a move that is one choice among others (Rita Young), nor one whose only company is a drawback
   * (Astral Travel's token).
   */
  "alongside?": "yes",
});

const clueAdditional = defineParameters({
  /** Required, so "an additional clue" is written as 1. */
  value: "amount",
});

const clueDiscover = defineParameters({
  value: "amount",
  /**
   * Discovered by an ability of its own, not as a skill test's result, on a card that also has a test
   * (Alton O'Connell spends evidence, Control Variable answers a revealed token): Clue Consequence leaves
   * it out.
   */
  "noTest?": "yes",
});

export const clues = defineCategory({
  clue: {
    "clue-discover-additional-this-location": clueAdditional,
    "clue-discover-additional-other-location": {
      ...clueAdditional,
      /**
       * True when the remote clue REPLACES the normal clue at your location ("instead of discovering a clue
       * at your location" — Seeking Answers, Professor William Webb), so the investigation nets no extra
       * clue; false when it is on top of it.
       */
      instead: "boolean",
    },
    "clue-discover-any-location": clueDiscover,
    "clue-discover-connecting-location": clueDiscover,
    "clue-discover-your-location": clueDiscover,
    "clue-place-your-location": {
      value: "number",
      /** The clue comes from the token bank, not from you (Mysteries Remain). */
      "fromBank?": "yes",
    },
  },
  location: {
    "location-connecting-enemy": {},
    "location-connecting-investigator": {},
    "location-create-connection": {},
    "location-move-clue": {},
    "location-move-damage": {},
    "location-move-enemy-control": {},
    "location-move-enemy-displace": {},
    "location-move-enemy-to-you": {},
    "location-move-investigator-any": moveInvestigator,
    "location-move-investigator-self": moveInvestigator,
    "location-move-investigator-performer": moveInvestigator,
    "location-clue-exist": {},
    "location-clue-zero": {},
    "location-enemy-zero": {},
    "location-enemy-exist": {
      /** An exhausted one ("if there is an exhausted enemy at your location", Forensic Kit, Clean Sneak). */
      "exhausted?": "yes",
    },
    "location-ignore-effects": {},
    "location-shroud-dependent": {},
    "location-shroud-reduction": { value: "amount" },
    "location-your-enemy": {},
    "location-your-investigator": {
      /**
       * The investigator can be at any location ("an investigator at any location", Ward of Protection
       * (2)); yours is one of them, so it still carries the tag.
       */
      "anyLocation?": "yes",
    },
    "location-your-ally": {},
  },
  remote: {
    "remote-investigate": {},
    "remote-move": {},
    "remote-play-event": {},
  },
});
