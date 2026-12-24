import { defineCompounds } from "../define.ts";

export const cards = defineCompounds({
  /** On arkham.life: Harvey Walters's draw engine. */
  "c-draw": {
    tags: [
      "deck-draw-you",
      "deck-draw-investigator",
      "deck-draw-fill-hand",
    ],
  },
  /** On arkham.life: Mandy Thompson's searches. */
  "c-deck-search": {
    tags: [
      "deck-search-you",
      "deck-search-investigator",
      "deck-search-reaction",
    ],
  },
  "c-player-deck-look-reveal": {
    tags: [
      "deck-look-you",
      "deck-look-investigator",
      "deck-reveal-you",
      "deck-reveal-investigator",
    ],
  },
  "c-deck-shuffle": {
    tags: [
      "deck-shuffle-encounter",
      "deck-shuffle-player",
      "deck-shuffle-into-encounter",
      "deck-shuffle-into-player",
    ],
  },
  /** On arkham.life: Harvey Walters and Joe Diamond, who want a big hand. */
  "c-big-hand": {
    tags: [
      { type: "condition-hand-size", where: { comparison: "min" } },
      "hand-size-max-increase",
      "hand-opening-increase",
    ],
  },
  /** On arkham.life: Patrice Hathaway, whose hand is emptied every upkeep. */
  "c-small-hand": {
    tags: [
      { type: "condition-hand-size", where: { comparison: "max" } },
    ],
  },
  "c-from-discard-pile": {
    tags: [
      "recursion-play-from-discard",
      "recursion-event",
      "recursion-asset",
      "play-area-into-play-from-discard",
      { type: "commit-from-non-hand", where: { source: "discard" } },
      "discard-pile-to-hand",
      "discard-pile-to-deck",
    ],
  },
  "c-dreaming": {
    tags: [
      "keyword-dreaming",
      "dream-remove",
      "dream-move",
      "dream-place",
      "dream-flip-asset",
      "dream-condition",
      "dream-play",
    ],
  },
});
