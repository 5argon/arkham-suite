import { defineCompounds } from "../define.ts";
import { onAResult } from "./on-a-test.ts";

export const clues = defineCompounds({
  /** On arkham.life: Trish Scarborough, who discovers clues at a location with an enemy. */
  "c-discover-clue": {
    tags: [
      "clue-discover-your-location",
      "clue-discover-connecting-location",
      "clue-discover-any-location",
      "clue-discover-additional-this-location",
      "clue-discover-additional-connecting-location",
      "clue-discover-additional-any-location",
    ],
  },
  /**
   * On arkham.life: Left out of the events played as a bonus with nothing to wait for: Joe Diamond's
   * hunch, the top card of Norman Withers and Patrice Hathaway.
   */
  "c-clue-handling": {
    tags: [
      "action-bold-investigate",
      "remote-investigate",
      "location-shroud-reduction",
      "clue-discover-any-location",
      "clue-discover-connecting-location",
      "clue-discover-your-location",
      "location-clue-exist",
    ],
  },
  /** Every way of investigating, and what helps an investigation by name, as `c-evade` is for evading. */
  "c-investigate": {
    tags: [
      "action-bold-investigate",
      "remote-investigate",
      { type: "action-take-immediate", where: { action: "investigate" } },
      // boosts for an investigation, of any skill
      { type: "stats-mod-boost-in-test-intellect", where: { action: "investigate" } },
      { type: "stats-mod-boost-in-test-agility", where: { action: "investigate" } },
      { type: "stats-mod-boost-in-test-willpower", where: { action: "investigate" } },
      { type: "stats-mod-boost-in-test-any", where: { action: "investigate" } },
      { type: "stats-mod-boost-constant-intellect", where: { action: "investigate" } },
      { type: "stats-mod-add-stat", where: { action: "investigate" } },
      { type: "test-difficulty-reduce", where: { action: "investigate" } },
      "location-shroud-reduction",
      "clue-discover-additional-this-location",
      "clue-discover-additional-connecting-location",
      "clue-discover-additional-any-location",
    ],
  },
  /** On arkham.life: Trish Scarborough, whose reaction follows clues discovered as a test's result. */
  "c-discover-clue-consequence": {
    tags: [
      { type: "clue-discover-your-location", unless: { noTest: true } },
      { type: "clue-discover-connecting-location", unless: { noTest: true } },
      { type: "clue-discover-any-location", unless: { noTest: true } },
      "clue-discover-additional-this-location",
      "clue-discover-additional-connecting-location",
      "clue-discover-additional-any-location",
    ],
    onlyWith: [
      ...onAResult,
    ],
  },
  "c-remote-clue": {
    tags: [
      "clue-discover-connecting-location",
      "clue-discover-any-location",
      "clue-discover-additional-connecting-location",
      "clue-discover-additional-any-location",
      "remote-investigate",
    ],
  },
  /**
   * On arkham.life: Kate Winthrop, and the parallel Rex Murphy, who places 1 of his clues instead of
   * adding curse tokens.
   */
  "c-clue-drop": {
    tags: [
      { type: "clue-place-your-location", where: { value: 1 }, unless: { fromBank: true } },
      "cost-free-spend-clue",
      "cost-reaction-spend-clue",
    ],
  },
  "c-clue-payoff": {
    tags: [
      "timing-after-successfully-investigate",
      "timing-after-discover-clue",
    ],
  },
  "c-off-stat-investigate": {
    tags: [
      { type: "stats-mod-use-instead-of", where: { insteadOf: "intellect" } },
      { type: "stats-mod-add-stat", where: { action: "investigate" } },
    ],
  },
  /** A move that skips the connections, or locations joined that aren't (Open Gate). */
  "c-warp": {
    tags: ["remote-move", "location-create-connection"],
  },
  /** On arkham.life: Monterey Jack and Ursula Downs, who move around. */
  "c-mobility": {
    tags: [
      "location-move-investigator-self",
      "location-move-investigator-performer",
      "location-move-investigator-any",
      "action-bold-move",
      { type: "action-take-immediate", where: { action: "move" } },
      // connecting locations (Open Gate)
      "location-create-connection",
    ],
  },
});
