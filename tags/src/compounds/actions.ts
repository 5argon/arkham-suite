import { defineCompounds } from "../define.ts";

export const actions = defineCompounds({
  "c-test-action": {
    tags: [
      "action-bold-fight",
      "action-bold-investigate",
      "action-bold-evade",
    ],
  },
  "c-extra-actions": {
    tags: [
      "action-additional",
      // actions outside the order of the turn (Quick Thinking, Haste)
      "action-take-immediate",
    ],
  },
  "c-action-compression": {
    tags: [
      "action-activate-ignoring-cost",
      "action-activate-from-hand",
      "action-additional-attack",
      "ready-self",
      "ready-asset",
    ],
  },
  "c-parley": {
    tags: ["action-bold-parley", "action-support-parley"],
  },
});
