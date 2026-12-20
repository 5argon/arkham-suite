import { defineCompounds } from "../define.ts";

export const cards = defineCompounds({
  "c-draw": {
    tags: [
      "deck-draw-you",
      "deck-draw-investigator",
      "deck-draw-fill-hand",
    ],
  },
  "c-deck-search": {
    tags: [
      "deck-search-you",
      "deck-search-investigator",
      "deck-search-reaction",
    ],
  },
  "c-player-deck-look": {
    tags: ["deck-look-you", "deck-look-investigator"],
  },
  "c-big-hand": {
    tags: [
      { type: "condition-hand-size", where: { comparison: "min" } },
      { type: "hand-size-dependent", where: { comparison: "min" } },
      "hand-size-max-increase",
      "hand-size-opening-increase",
    ],
  },
  "c-small-hand": {
    tags: [
      { type: "condition-hand-size", where: { comparison: "max" } },
      { type: "hand-size-dependent", where: { comparison: "max" } },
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
